import React, { useState } from "react";

const normalizeAnswer = (text) => {
  return text.trim().toLowerCase();
};

const FillBlanksTest = ({ test }) => {
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswerChange = (index, value) => {
    if (showResults) return;

    setAnswers({
      ...answers,
      [index]: value,
    });
  };

  const isAnswerCorrect = (item, index) => {
    const studentAnswer = normalizeAnswer(answers[index] || "");

    return item.correctAnswers.some(
      (correctAnswer) => normalizeAnswer(correctAnswer) === studentAnswer,
    );
  };

  const score = test.items.filter((item, index) =>
    isAnswerCorrect(item, index),
  ).length;

  const allAnswered = test.items.every((_, index) => answers[index]);

  return (
    <div>
      {test.items.map((item, index) => {
        const isCorrect = isAnswerCorrect(item, index);

        return (
          <div key={index} className="test-item">
            <p>
              <strong>{index + 1}.</strong> {item.beforeText}{" "}
              <input
                type="text"
                value={answers[index] || ""}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                disabled={showResults}
                placeholder="Scrie răspunsul"
              />{" "}
              {item.afterText}
            </p>

            {showResults && (
              <p className={isCorrect ? "correct" : "incorrect"}>
                {isCorrect
                  ? "✔ Corect"
                  : `✘ Greșit. Variante corecte: ${item.correctAnswers.join(
                      ", ",
                    )}`}
              </p>
            )}
          </div>
        );
      })}

      {!showResults && (
        <button
          className="check-button"
          onClick={() => setShowResults(true)}
          disabled={!allAnswered}
        >
          Verifică răspunsurile
        </button>
      )}

      {showResults && (
        <div className="result-box">
          <h3>
            Punctaj: {score} / {test.items.length}
          </h3>

          <button
            onClick={() => {
              setAnswers({});
              setShowResults(false);
            }}
          >
            Încearcă din nou
          </button>
        </div>
      )}
    </div>
  );
};

export default FillBlanksTest;
