import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const MAX_ANSWERS = 5;
const MAX_CHARACTERS = 200;

const RephraseExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [statement, setStatement] = useState(initialData?.statement || "");
  const [correctAnswers, setCorrectAnswers] = useState(
    initialData?.correctAnswers?.length ? initialData.correctAnswers : [""],
  );

  const isDirty =
    statement !== (initialData?.statement || "") ||
    JSON.stringify(correctAnswers) !==
      JSON.stringify(initialData?.correctAnswers || [""]);

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleAnswerChange = (index, value) => {
    const updated = [...correctAnswers];
    updated[index] = value;
    setCorrectAnswers(updated);
  };

  const handleAddAnswer = () => {
    if (correctAnswers.length >= MAX_ANSWERS) return;

    const lastAnswer = correctAnswers[correctAnswers.length - 1];

    if (!lastAnswer.trim()) {
      alert("Completează varianta anterioară înainte de a adăuga alta.");
      return;
    }

    setCorrectAnswers([...correctAnswers, ""]);
  };

  const handleSave = () => {
    const cleanAnswers = correctAnswers
      .map((answer) => answer.trim())
      .filter((answer) => answer !== "");

    if (!statement.trim()) {
      alert("Completează enunțul.");
      return;
    }

    if (cleanAnswers.length === 0) {
      alert("Adaugă cel puțin un răspuns corect.");
      return;
    }

    onSaveItem({
      statement: statement.trim(),
      correctAnswers: cleanAnswers,
    });

    if (!initialData) {
      setStatement("");
      setCorrectAnswers([""]);
    }
  };

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Enunț / exemplu</label>
      <textarea
        value={statement}
        onChange={(e) => setStatement(e.target.value)}
        placeholder="Ex: Reformulează enunțul folosind structura indicată."
        rows="3"
        maxLength={MAX_CHARACTERS}
      />
      <small>
        {statement.length} / {MAX_CHARACTERS} caractere
      </small>

      <label>Răspunsuri corecte</label>

      {correctAnswers.map((answer, index) => (
        <div key={index}>
          <textarea
            value={answer}
            onChange={(e) => handleAnswerChange(index, e.target.value)}
            placeholder={`Variantă corectă ${index + 1}`}
            rows="2"
            maxLength={MAX_CHARACTERS}
          />
          <small>
            {answer.length} / {MAX_CHARACTERS} caractere
          </small>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAddAnswer}
        disabled={
          correctAnswers.length >= MAX_ANSWERS ||
          !correctAnswers[correctAnswers.length - 1].trim()
        }
      >
        Adaugă altă variantă de răspuns
      </button>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default RephraseExerciseForm;
