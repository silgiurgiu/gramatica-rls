import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const TrueFalseExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [statement, setStatement] = useState(initialData?.statement || "");
  const [correctAnswer, setCorrectAnswer] = useState(
    initialData?.correctAnswer || "",
  );

  const isDirty =
    statement !== (initialData?.statement || "") ||
    correctAnswer !== (initialData?.correctAnswer || "");

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (!statement.trim() || !correctAnswer) {
      alert("Completează enunțul și răspunsul corect.");
      return;
    }

    onSaveItem({
      statement: statement.trim(),
      correctAnswer,
    });

    if (!initialData) {
      setStatement("");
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
        placeholder="Ex: Substantivul este o parte de vorbire flexibilă."
        rows="3"
      />

      <label>Răspuns corect</label>
      <select
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
      >
        <option value="" disabled hidden>
          Alege răspunsul corect
        </option>
        <option value="true">Adevărat</option>
        <option value="false">Fals</option>
      </select>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default TrueFalseExerciseForm;
