import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const FillBlanksExerciseForm = ({ onSaveItem, onDirtyChange }) => {
  const [beforeText, setBeforeText] = useState("");
  const [afterText, setAfterText] = useState("");
  const [correctAnswers, setCorrectAnswers] = useState("");

  const isDirty = beforeText || afterText || correctAnswers;

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (!beforeText || !afterText || !correctAnswers) {
      alert("Completează toate câmpurile exercițiului.");
      return;
    }

    const correctAnswersArray = correctAnswers
      .split(",")
      .map((answer) => answer.trim())
      .filter((answer) => answer !== "");

    if (correctAnswersArray.length === 0) {
      alert("Adaugă cel puțin un răspuns corect.");
      return;
    }

    onSaveItem({
      beforeText,
      afterText,
      correctAnswers: correctAnswersArray,
    });

    setBeforeText("");
    setAfterText("");
    setCorrectAnswers("");
  };

  return (
    <div className="exercise-form">
      <h4>Adaugă exercițiu în test</h4>

      <label>Text înainte de spațiul liber</label>
      <input
        type="text"
        value={beforeText}
        onChange={(e) => setBeforeText(e.target.value)}
        placeholder="Ex: Azi noi"
      />

      <label>Text după spațiul liber</label>
      <input
        type="text"
        value={afterText}
        onChange={(e) => setAfterText(e.target.value)}
        placeholder="Ex: ciocolată."
      />

      <label>Răspunsuri corecte, separate prin virgulă</label>
      <input
        type="text"
        value={correctAnswers}
        onChange={(e) => setCorrectAnswers(e.target.value)}
        placeholder="Ex: mâncăm, mancam"
      />

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>
          {beforeText || "..."} <input disabled placeholder="răspuns" />{" "}
          {afterText || "..."}
        </p>
      </div>

      <button onClick={handleSave}>Salvează exercițiul</button>
    </div>
  );
};

export default FillBlanksExerciseForm;
