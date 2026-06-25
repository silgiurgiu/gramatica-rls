import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const DragToBlanksExerciseForm = ({ onSaveItem, onDirtyChange }) => {
  const [textWithBlanks, setTextWithBlanks] = useState("");
  const [answers, setAnswers] = useState([]);

  const blankCount = (textWithBlanks.match(/___/g) || []).length;

  useEffect(() => {
    setAnswers((prev) => {
      const updated = [...prev];

      while (updated.length < blankCount) {
        updated.push("");
      }

      return updated.slice(0, blankCount);
    });
  }, [blankCount]);

  const isDirty = textWithBlanks || answers.some((answer) => answer);

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleAnswerChange = (index, value) => {
    const updated = [...answers];
    updated[index] = value;
    setAnswers(updated);
  };

  const handleSave = () => {
    if (!textWithBlanks.trim()) {
      alert("Completează textul exercițiului.");
      return;
    }

    if (blankCount < 5) {
      alert("Acest tip de test trebuie să aibă minimum 5 spații libere.");
      return;
    }

    if (blankCount > 30) {
      alert("Acest tip de test poate avea maximum 30 de spații libere.");
      return;
    }

    if (answers.some((answer) => !answer.trim())) {
      alert("Completează răspunsul corect pentru fiecare spațiu liber.");
      return;
    }

    const parts = textWithBlanks.split("___");

    const options = answers.map((answer, index) => ({
      id: `option-${index}`,
      text: answer.trim(),
    }));

    onSaveItem({
      textWithBlanks,
      parts,
      blanks: answers.map((answer, index) => ({
        id: `blank-${index}`,
        number: index + 1,
        correctOptionId: `option-${index}`,
        correctAnswer: answer.trim(),
      })),
      options,
    });

    setTextWithBlanks("");
    setAnswers([]);
  };

  const previewParts = textWithBlanks.split("___");

  return (
    <div className="exercise-form">
      <h4>Adaugă exercițiu în test</h4>

      <label>Text cu spații libere</label>
      <textarea
        value={textWithBlanks}
        onChange={(e) => setTextWithBlanks(e.target.value)}
        placeholder="Ex: Azi noi ___ la școală și ___ o lecție nouă."
        rows="5"
      />

      <small>
        Scrie trei linii ___ acolo unde vrei să apară o casetă liberă. Număr
        actual de spații: {blankCount} / 30.
      </small>

      {blankCount > 0 && (
        <div className="exercise-preview">
          <strong>Previzualizare cu spații numerotate:</strong>

          <p>
            {previewParts.map((part, index) => (
              <React.Fragment key={index}>
                <span>{part}</span>

                {index < blankCount && (
                  <span className="blank-number-preview">
                    spațiu {index + 1}
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>
      )}

      {blankCount > 0 && (
        <>
          <h5>Răspunsuri corecte</h5>

          {answers.map((answer, index) => (
            <div key={index}>
              <label>Răspuns pentru spațiul {index + 1}</label>
              <input
                type="text"
                value={answer}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                placeholder={`Răspuns ${index + 1}`}
              />
            </div>
          ))}
        </>
      )}

      <button onClick={handleSave}>Salvează exercițiul</button>
    </div>
  );
};

export default DragToBlanksExerciseForm;
