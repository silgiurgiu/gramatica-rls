import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const DropdownExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [beforeText, setBeforeText] = useState(initialData?.beforeText || "");
  const [afterText, setAfterText] = useState(initialData?.afterText || "");
  const [options, setOptions] = useState(
    initialData?.options?.join(", ") || "",
  );
  const [correctAnswer, setCorrectAnswer] = useState(
    initialData?.correctAnswer || "",
  );

  const isDirty =
    beforeText !== (initialData?.beforeText || "") ||
    afterText !== (initialData?.afterText || "") ||
    options !== (initialData?.options?.join(", ") || "") ||
    correctAnswer !== (initialData?.correctAnswer || "");

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (
      !beforeText.trim() ||
      !afterText.trim() ||
      !options.trim() ||
      !correctAnswer.trim()
    ) {
      alert("Completează toate câmpurile exercițiului.");
      return;
    }

    const optionsArray = options
      .split(",")
      .map((option) => option.trim())
      .filter((option) => option !== "");

    if (optionsArray.length < 2) {
      alert("Adaugă cel puțin două variante de răspuns.");
      return;
    }

    if (!optionsArray.includes(correctAnswer.trim())) {
      alert("Răspunsul corect trebuie să existe în lista de variante.");
      return;
    }

    onSaveItem({
      beforeText: beforeText.trim(),
      afterText: afterText.trim(),
      options: optionsArray,
      correctAnswer: correctAnswer.trim(),
    });

    if (!initialData) {
      setBeforeText("");
      setAfterText("");
      setOptions("");
      setCorrectAnswer("");
    }
  };

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Text înainte de dropdown</label>
      <input
        type="text"
        value={beforeText}
        onChange={(e) => setBeforeText(e.target.value)}
        placeholder="Ex: Eu"
      />

      <label>Text după dropdown</label>
      <input
        type="text"
        value={afterText}
        onChange={(e) => setAfterText(e.target.value)}
        placeholder="Ex: la școală."
      />

      <label>Variante de răspuns, separate prin virgulă</label>
      <input
        type="text"
        value={options}
        onChange={(e) => setOptions(e.target.value)}
        placeholder="Ex: merg, merge, mergem"
      />

      <label>Răspuns corect</label>
      <input
        type="text"
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
        placeholder="Ex: merg"
      />

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default DropdownExerciseForm;
