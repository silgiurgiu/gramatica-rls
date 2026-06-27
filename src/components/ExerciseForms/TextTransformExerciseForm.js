import React, { useEffect, useRef, useState } from "react";
import "./ExerciseForms.css";

const buildSegmentsFromInitialData = (initialData) => {
  if (!initialData) return [];

  const textParts = initialData.textParts || [];
  const targets = initialData.targets || [];
  const segments = [];

  textParts.forEach((part, index) => {
    if (part) {
      segments.push({
        type: "text",
        text: part,
      });
    }

    if (index < targets.length) {
      segments.push({
        type: "target",
        prompt: targets[index].prompt || "",
        correctAnswer: targets[index].correctAnswers?.[0] || "",
      });
    }
  });

  return segments;
};

const buildItemFromSegments = (segments) => {
  const targets = segments.filter((segment) => segment.type === "target");

  if (targets.length < 5 || targets.length > 30) {
    return null;
  }

  if (targets.some((target) => !target.prompt.trim())) {
    return null;
  }

  const textParts = [];
  const cleanTargets = [];

  segments.forEach((segment) => {
    if (segment.type === "text") {
      if (textParts.length === cleanTargets.length) {
        textParts.push(segment.text);
      } else {
        textParts[textParts.length - 1] += segment.text;
      }
    }

    if (segment.type === "target") {
      cleanTargets.push({
        prompt: segment.prompt.trim(),
        correctAnswers: [segment.correctAnswer.trim()],
      });

      textParts.push("");
    }
  });

  return {
    textParts,
    targets: cleanTargets,
  };
};

const TextTransformExerciseForm = ({
  onSaveItem,
  onItemChange,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const editorRef = useRef(null);

  const initialSegments = buildSegmentsFromInitialData(initialData);

  const [sourceText, setSourceText] = useState("");
  const [segments, setSegments] = useState(initialSegments);
  const [isLoaded, setIsLoaded] = useState(Boolean(initialData));

  const isAutoMode = typeof onItemChange === "function";

  const isDirty = initialData
    ? JSON.stringify(segments) !== JSON.stringify(initialSegments)
    : sourceText || segments.length > 0;

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isAutoMode) return;

    const item = buildItemFromSegments(segments);
    onItemChange(item);
  }, [segments, isAutoMode, onItemChange]);

  const loadText = () => {
    if (!sourceText.trim()) {
      alert("Scrie mai întâi textul exercițiului.");
      return;
    }

    setSegments([
      {
        type: "text",
        text: sourceText,
      },
    ]);

    setIsLoaded(true);
  };

  const markSelection = () => {
    const selection = window.getSelection();

    if (!selection || selection.isCollapsed) {
      alert("Selectează cu mouse-ul un cuvânt sau două cuvinte din text.");
      return;
    }

    const selectedText = selection.toString();

    if (!selectedText.trim()) {
      alert("Selecția este goală.");
      return;
    }

    const wordCount = selectedText.trim().split(/\s+/).length;

    if (wordCount > 2) {
      alert("Poți marca maximum două cuvinte ca element unitar.");
      return;
    }

    const range = selection.getRangeAt(0);
    const parentElement = range.startContainer.parentElement;
    const segmentIndex = Number(parentElement?.dataset?.segmentIndex);

    if (Number.isNaN(segmentIndex)) {
      alert("Selecția trebuie făcută în textul afișat pentru marcare.");
      return;
    }

    const segment = segments[segmentIndex];

    if (!segment || segment.type !== "text") {
      alert("Această zonă este deja marcată.");
      return;
    }

    const start = range.startOffset;
    const end = range.endOffset;

    const before = segment.text.slice(0, start);
    const marked = segment.text.slice(start, end);
    const after = segment.text.slice(end);

    const updatedSegments = [
      ...segments.slice(0, segmentIndex),
      ...(before ? [{ type: "text", text: before }] : []),
      {
        type: "target",
        prompt: "",
        correctAnswer: marked,
      },
      ...(after ? [{ type: "text", text: after }] : []),
      ...segments.slice(segmentIndex + 1),
    ];

    setSegments(updatedSegments);
    selection.removeAllRanges();
  };

  const updatePrompt = (targetNumber, value) => {
    let currentTarget = -1;

    const updated = segments.map((segment) => {
      if (segment.type !== "target") return segment;

      currentTarget += 1;

      if (currentTarget === targetNumber) {
        return {
          ...segment,
          prompt: value,
        };
      }

      return segment;
    });

    setSegments(updated);
  };

  const removeTarget = (targetNumber) => {
    let currentTarget = -1;
    const updated = [];

    segments.forEach((segment) => {
      if (segment.type !== "target") {
        updated.push(segment);
        return;
      }

      currentTarget += 1;

      if (currentTarget === targetNumber) {
        updated.push({
          type: "text",
          text: segment.correctAnswer,
        });
      } else {
        updated.push(segment);
      }
    });

    setSegments(updated);
  };

  const handleSave = () => {
    const item = buildItemFromSegments(segments);

    if (!item) {
      const targets = segments.filter((segment) => segment.type === "target");

      if (targets.length < 5) {
        alert("Acest tip de test trebuie să aibă minimum 5 elemente marcate.");
        return;
      }

      if (targets.length > 30) {
        alert("Acest tip de test poate avea maximum 30 de elemente marcate.");
        return;
      }

      const missingPromptIndex = targets.findIndex(
        (target) => !target.prompt.trim(),
      );

      if (missingPromptIndex !== -1) {
        alert(
          `Completează indicația pentru elementul marcat ${
            missingPromptIndex + 1
          }.`,
        );
        return;
      }

      return;
    }

    onSaveItem(item);

    if (!initialData) {
      setSourceText("");
      setSegments([]);
      setIsLoaded(false);
    }
  };

  let targetIndex = -1;

  return (
    <div className="exercise-form">
      <h4>
        {initialData
          ? "Editează exercițiul unic"
          : "Configurează exercițiul unic"}
      </h4>

      {!isLoaded && (
        <>
          <label>Text compact</label>
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Scrie aici textul complet al exercițiului."
            rows="8"
          />

          <button type="button" onClick={loadText}>
            Încarcă textul pentru marcare
          </button>
        </>
      )}

      {isLoaded && (
        <>
          <p>
            Selectează cu mouse-ul un cuvânt sau două cuvinte, apoi apasă
            „Marchează selecția”.
          </p>

          <div ref={editorRef} className="text-marking-area">
            {segments.map((segment, index) => {
              if (segment.type === "text") {
                return (
                  <span key={index} data-segment-index={index}>
                    {segment.text}
                  </span>
                );
              }

              targetIndex += 1;

              return (
                <span key={index} className="marked-text-target">
                  {segment.correctAnswer}
                </span>
              );
            })}
          </div>

          <button type="button" onClick={markSelection}>
            Marchează selecția
          </button>

          <h5>Elemente marcate</h5>

          {segments
            .filter((segment) => segment.type === "target")
            .map((target, index) => (
              <div key={index} className="marked-word-editor">
                <strong>
                  Element {index + 1}: {target.correctAnswer}
                </strong>

                <label>Indicație afișată studentului</label>
                <input
                  type="text"
                  value={target.prompt}
                  onChange={(e) => updatePrompt(index, e.target.value)}
                  placeholder="Ex: infinitiv / un pronume / adjectiv derivat"
                />

                <label>Răspuns corect</label>
                <input type="text" value={target.correctAnswer} disabled />

                <button type="button" onClick={() => removeTarget(index)}>
                  Elimină marcarea
                </button>
              </div>
            ))}

          {!isAutoMode && <button onClick={handleSave}>{submitLabel}</button>}
        </>
      )}
    </div>
  );
};

export default TextTransformExerciseForm;
