import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const SelectionExerciseForm = ({
  optionCount = 3,
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [statement, setStatement] = useState(initialData?.statement || "");
  const [options, setOptions] = useState(
    initialData?.options || Array(optionCount).fill(""),
  );
  const [correctAnswer, setCorrectAnswer] = useState(
    initialData?.correctAnswer || "",
  );

  useEffect(() => {
    if (!initialData) {
      setOptions(Array(optionCount).fill(""));
    }
  }, [optionCount, initialData]);

  const isDirty =
    statement !== (initialData?.statement || "") ||
    correctAnswer !== (initialData?.correctAnswer || "") ||
    JSON.stringify(options) !== JSON.stringify(initialData?.options || []);

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleOptionChange = (index, value) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleSave = () => {
    if (!statement.trim()) {
      alert("Completează enunțul exercițiului.");
      return;
    }

    if (options.some((option) => !option.trim())) {
      alert("Completează toate variantele de răspuns.");
      return;
    }

    if (!correctAnswer) {
      alert("Alege răspunsul corect.");
      return;
    }

    onSaveItem({
      statement: statement.trim(),
      options: options.map((option) => option.trim()),
      correctAnswer,
    });

    if (!initialData) {
      setStatement("");
      setOptions(Array(optionCount).fill(""));
      setCorrectAnswer("");
    }
  };

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Enunț</label>
      <textarea
        value={statement}
        onChange={(e) => setStatement(e.target.value)}
        placeholder="Ex: Alege varianta corectă."
        rows="3"
      />

      <label>Variante de răspuns</label>

      {options.map((option, index) => (
        <input
          key={index}
          type="text"
          value={option}
          onChange={(e) => handleOptionChange(index, e.target.value)}
          placeholder={`Varianta ${index + 1}`}
        />
      ))}

      <label>Răspuns corect</label>
      <select
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
      >
        <option value="" disabled hidden>
          Alege răspunsul corect
        </option>

        {options.map((option, index) => (
          <option key={index} value={option} disabled={!option.trim()}>
            {option || `Varianta ${index + 1}`}
          </option>
        ))}
      </select>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default SelectionExerciseForm;
