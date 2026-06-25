import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const MAX_LENGTH = 200;
const MAX_CORRECT_ANSWERS = 5;

const RephraseExerciseForm = ({ onSaveItem, onDirtyChange }) => {
  const [statement, setStatement] = useState("");
  const [correctAnswers, setCorrectAnswers] = useState([""]);

  const isDirty =
    statement || correctAnswers.some((answer) => answer.trim() !== "");

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleCorrectAnswerChange = (index, value) => {
    const updatedAnswers = [...correctAnswers];
    updatedAnswers[index] = value;
    setCorrectAnswers(updatedAnswers);
  };

  const handleAddCorrectAnswer = () => {
    if (correctAnswers.length >= MAX_CORRECT_ANSWERS) {
      alert("Poți adăuga maximum 5 variante corecte.");
      return;
    }

    const lastAnswer = correctAnswers[correctAnswers.length - 1];

    if (!lastAnswer.trim()) {
      alert("Completează varianta anterioară înainte de a adăuga alta.");
      return;
    }

    setCorrectAnswers([...correctAnswers, ""]);
  };

  const handleSave = () => {
    if (!statement.trim()) {
      alert("Completează enunțul exercițiului.");
      return;
    }

    const cleanAnswers = correctAnswers
      .map((answer) => answer.trim())
      .filter((answer) => answer !== "");

    if (cleanAnswers.length === 0) {
      alert("Adaugă cel puțin un răspuns corect.");
      return;
    }

    const hasTooLongAnswer = cleanAnswers.some(
      (answer) => answer.length > MAX_LENGTH,
    );

    if (hasTooLongAnswer) {
      alert("Fiecare variantă corectă poate avea maximum 200 de caractere.");
      return;
    }

    onSaveItem({
      statement: statement.trim(),
      correctAnswers: cleanAnswers,
    });

    setStatement("");
    setCorrectAnswers([""]);
  };

  const canAddAnotherAnswer =
    correctAnswers.length < MAX_CORRECT_ANSWERS &&
    correctAnswers[correctAnswers.length - 1].trim() !== "";

  return (
    <div className="exercise-form">
      <h4>Adaugă exercițiu în test</h4>

      <label>Enunț / exemplu pentru reformulare</label>
      <textarea
        value={statement}
        maxLength={MAX_LENGTH}
        onChange={(e) => setStatement(e.target.value)}
        placeholder="Ex: Reformulează enunțul folosind construcția indicată."
        rows="3"
      />

      <small>
        {statement.length} / {MAX_LENGTH} caractere
      </small>

      <label>Variante de răspuns corect</label>

      {correctAnswers.map((answer, index) => (
        <div key={index}>
          <textarea
            value={answer}
            maxLength={MAX_LENGTH}
            onChange={(e) => handleCorrectAnswerChange(index, e.target.value)}
            placeholder={`Varianta corectă ${index + 1}`}
            rows="2"
          />

          <small>
            {answer.length} / {MAX_LENGTH} caractere
          </small>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAddCorrectAnswer}
        disabled={!canAddAnotherAnswer}
      >
        Adaugă altă variantă de răspuns
      </button>

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>{statement || "Enunțul exercițiului..."}</p>
        <textarea disabled placeholder="Răspunsul studentului" rows="3" />
      </div>

      <button onClick={handleSave}>Salvează exercițiul</button>
    </div>
  );
};

export default RephraseExerciseForm;
