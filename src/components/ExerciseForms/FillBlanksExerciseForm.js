import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const FillBlanksExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [beforeText, setBeforeText] = useState(initialData?.beforeText || "");
  const [afterText, setAfterText] = useState(initialData?.afterText || "");
  const [correctAnswers, setCorrectAnswers] = useState(
    initialData?.correctAnswers?.join(", ") || "",
  );

  const isDirty =
    beforeText !== (initialData?.beforeText || "") ||
    afterText !== (initialData?.afterText || "") ||
    correctAnswers !== (initialData?.correctAnswers?.join(", ") || "");

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (!afterText.trim() || !correctAnswers.trim()) {
      alert("Completează textul după spațiul liber și răspunsurile.");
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
      beforeText: beforeText.trim(),
      afterText: afterText.trim(),
      correctAnswers: correctAnswersArray,
    });

    if (!initialData) {
      setBeforeText("");
      setAfterText("");
      setCorrectAnswers("");
    }
  };

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Text înainte de spațiul liber</label>
      <input
        type="text"
        value={beforeText}
        onChange={(e) => setBeforeText(e.target.value)}
        placeholder="Poate rămâne gol"
      />

      <label>Răspunsuri corecte, separate prin virgulă</label>
      <input
        type="text"
        value={correctAnswers}
        onChange={(e) => setCorrectAnswers(e.target.value)}
        placeholder="Ex: mâncăm, mancam"
      />

      <label>Text după spațiul liber</label>
      <input
        type="text"
        value={afterText}
        onChange={(e) => setAfterText(e.target.value)}
        placeholder="Ex: ciocolată."
      />

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>
          {beforeText && <>{beforeText} </>}
          <input disabled placeholder="răspuns" /> {afterText || "..."}
        </p>
      </div>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default FillBlanksExerciseForm;
