import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const SelectionExerciseForm = ({ onSaveItem, onDirtyChange, optionCount }) => {
  const [statement, setStatement] = useState("");
  const [options, setOptions] = useState(Array(optionCount).fill(""));
  const [correctAnswer, setCorrectAnswer] = useState("");

  useEffect(() => {
    setOptions(Array(optionCount).fill(""));
    setCorrectAnswer("");
  }, [optionCount]);

  const isDirty =
    statement || options.some((option) => option) || correctAnswer;

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);

    if (correctAnswer === options[index]) {
      setCorrectAnswer("");
    }
  };

  const handleSave = () => {
    const cleanOptions = options.map((option) => option.trim());

    if (!statement.trim()) {
      alert("Completează enunțul exercițiului.");
      return;
    }

    if (cleanOptions.some((option) => option === "")) {
      alert(`Completează toate cele ${optionCount} variante de răspuns.`);
      return;
    }

    if (!correctAnswer) {
      alert("Alege răspunsul corect.");
      return;
    }

    onSaveItem({
      statement: statement.trim(),
      options: cleanOptions,
      correctAnswer,
    });

    setStatement("");
    setOptions(Array(optionCount).fill(""));
    setCorrectAnswer("");
  };

  return (
    <div className="exercise-form">
      <h4>Adaugă exercițiu în test</h4>

      <label>Enunț</label>
      <textarea
        value={statement}
        onChange={(e) => setStatement(e.target.value)}
        placeholder="Ex: Alege forma corectă."
        rows="3"
      />

      {options.map((option, index) => (
        <div key={index}>
          <label>Varianta {index + 1}</label>
          <input
            type="text"
            value={option}
            onChange={(e) => handleOptionChange(index, e.target.value)}
            placeholder={`Varianta ${index + 1}`}
          />
        </div>
      ))}

      <label>Răspuns corect</label>
      <select
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
      >
        <option value="" disabled hidden>
          Alege răspunsul corect
        </option>

        {options
          .map((option) => option.trim())
          .filter((option) => option !== "")
          .map((option, index) => (
            <option key={index} value={option}>
              {option}
            </option>
          ))}
      </select>

      <button onClick={handleSave}>Salvează exercițiul</button>
    </div>
  );
};

export default SelectionExerciseForm;
