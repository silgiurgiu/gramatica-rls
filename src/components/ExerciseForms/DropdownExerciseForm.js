import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const DropdownExerciseForm = ({ onSaveItem, onDirtyChange }) => {
  const [beforeText, setBeforeText] = useState("");
  const [afterText, setAfterText] = useState("");
  const [options, setOptions] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");

  const isDirty = beforeText || afterText || options || correctAnswer;

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (!beforeText || !afterText || !options || !correctAnswer) {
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
      beforeText,
      afterText,
      options: optionsArray,
      correctAnswer: correctAnswer.trim(),
    });

    setBeforeText("");
    setAfterText("");
    setOptions("");
    setCorrectAnswer("");
  };

  return (
    <div className="exercise-form">
      <h4>Adaugă exercițiu în test</h4>

      <label>Text înainte de dropdown</label>
      <input
        type="text"
        value={beforeText}
        onChange={(e) => setBeforeText(e.target.value)}
        placeholder="Ex: Azi noi"
      />

      <label>Text după dropdown</label>
      <input
        type="text"
        value={afterText}
        onChange={(e) => setAfterText(e.target.value)}
        placeholder="Ex: ciocolată."
      />

      <label>Variante de răspuns, separate prin virgulă</label>
      <input
        type="text"
        value={options}
        onChange={(e) => setOptions(e.target.value)}
        placeholder="Ex: mănânci, mâncăm, vor mânca"
      />

      <label>Răspuns corect</label>
      <input
        type="text"
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
        placeholder="Ex: mâncăm"
      />

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>
          {beforeText || "..."}{" "}
          <select disabled>
            <option>{correctAnswer || "răspuns"}</option>
          </select>{" "}
          {afterText || "..."}
        </p>
      </div>

      <button onClick={handleSave}>Salvează exercițiul</button>
    </div>
  );
};

export default DropdownExerciseForm;
