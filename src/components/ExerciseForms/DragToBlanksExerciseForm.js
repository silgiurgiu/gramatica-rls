import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const DragToBlanksExerciseForm = ({
  onItemChange,
  onDirtyChange,
  initialData = null,
}) => {
  const [textWithBlanks, setTextWithBlanks] = useState(
    initialData?.textWithBlanks || "",
  );
  const [answers, setAnswers] = useState(
    initialData?.blanks?.map((blank) => blank.correctAnswer) || [],
  );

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

  const isDirty =
    textWithBlanks.trim() !== "" || answers.some((answer) => answer.trim());

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (
      !textWithBlanks.trim() ||
      blankCount < 5 ||
      blankCount > 30 ||
      answers.length !== blankCount ||
      answers.some((answer) => !answer.trim())
    ) {
      onItemChange(null);
      return;
    }

    const parts = textWithBlanks.split("___");

    const options = answers.map((answer, index) => ({
      id: `option-${index}`,
      text: answer.trim(),
    }));

    onItemChange({
      textWithBlanks: textWithBlanks.trim(),
      parts,
      blanks: answers.map((answer, index) => ({
        id: `blank-${index}`,
        number: index + 1,
        correctOptionId: `option-${index}`,
        correctAnswer: answer.trim(),
      })),
      options,
    });
  }, [textWithBlanks, answers, blankCount, onItemChange]);

  const handleAnswerChange = (index, value) => {
    const updated = [...answers];
    updated[index] = value;
    setAnswers(updated);
  };

  const previewParts = textWithBlanks.split("___");

  return (
    <div className="exercise-form">
      <h4>Configurează exercițiul unic</h4>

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
    </div>
  );
};

export default DragToBlanksExerciseForm;
