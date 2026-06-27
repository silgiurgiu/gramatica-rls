import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const MAX_ALTERNATIVES = 3;

const splitWords = (text) => {
  return text.trim().split(/\s+/).filter(Boolean);
};

const OrderingExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [mainSentence, setMainSentence] = useState(initialData?.sentence || "");

  const [alternativeAnswers, setAlternativeAnswers] = useState(
    initialData?.correctAnswers?.length > 1
      ? initialData.correctAnswers.slice(1)
      : [""],
  );

  const isDirty =
    mainSentence !== (initialData?.sentence || "") ||
    JSON.stringify(alternativeAnswers) !==
      JSON.stringify(
        initialData?.correctAnswers?.length > 1
          ? initialData.correctAnswers.slice(1)
          : [""],
      );

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleAlternativeChange = (index, value) => {
    const updated = [...alternativeAnswers];
    updated[index] = value;
    setAlternativeAnswers(updated);
  };

  const handleAddAlternative = () => {
    if (alternativeAnswers.length >= MAX_ALTERNATIVES) {
      alert("Poți adăuga maximum 3 variante alternative.");
      return;
    }

    const lastAnswer = alternativeAnswers[alternativeAnswers.length - 1];

    if (!lastAnswer.trim()) {
      alert("Completează varianta anterioară înainte de a adăuga alta.");
      return;
    }

    setAlternativeAnswers([...alternativeAnswers, ""]);
  };

  const handleSave = () => {
    if (!mainSentence.trim()) {
      alert("Completează propoziția corectă.");
      return;
    }

    const mainWords = splitWords(mainSentence);

    if (mainWords.length < 2) {
      alert("Propoziția trebuie să conțină cel puțin două cuvinte.");
      return;
    }

    const cleanAlternatives = alternativeAnswers
      .map((answer) => answer.trim())
      .filter((answer) => answer !== "");

    const correctAnswers = [mainSentence.trim(), ...cleanAlternatives];

    onSaveItem({
      sentence: mainSentence.trim(),
      words: mainWords.map((word, index) => ({
        id: initialData?.words?.[index]?.id || `word-${Date.now()}-${index}`,
        text: word,
      })),
      correctAnswers,
    });

    if (!initialData) {
      setMainSentence("");
      setAlternativeAnswers([""]);
    }
  };

  const canAddAlternative =
    alternativeAnswers.length < MAX_ALTERNATIVES &&
    alternativeAnswers[alternativeAnswers.length - 1].trim() !== "";

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Propoziția corectă</label>
      <textarea
        value={mainSentence}
        onChange={(e) => setMainSentence(e.target.value)}
        placeholder="Ex: Eu merg astăzi la bibliotecă."
        rows="3"
      />

      <small>Aplicația va amesteca automat cuvintele pentru student.</small>

      <label>Variante corecte alternative</label>

      {alternativeAnswers.map((answer, index) => (
        <div key={index}>
          <textarea
            value={answer}
            onChange={(e) => handleAlternativeChange(index, e.target.value)}
            placeholder={`Variantă alternativă ${index + 1}`}
            rows="2"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={handleAddAlternative}
        disabled={!canAddAlternative}
      >
        Adaugă variantă alternativă
      </button>

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>
          {mainSentence
            ? splitWords(mainSentence).join(" | ")
            : "Cuvintele propoziției vor apărea amestecate."}
        </p>
      </div>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default OrderingExerciseForm;
