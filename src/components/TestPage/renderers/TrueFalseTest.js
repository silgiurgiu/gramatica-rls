import React, { useState } from "react";

const TrueFalseTest = ({ test }) => {
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswerChange = (index, value) => {
    if (showResults) return;

    setAnswers({
      ...answers,
      [index]: value,
    });
  };

  const score = test.items.filter(
    (item, index) => answers[index] === item.correctAnswer,
  ).length;

  const allAnswered = test.items.every((_, index) => answers[index]);

  return (
    <div>
      {test.items.map((item, index) => {
        const isCorrect = answers[index] === item.correctAnswer;

        return (
          <div key={index} className="test-item">
            <p>
              <strong>{index + 1}.</strong> {item.statement}
            </p>

            <label>
              <input
                type="radio"
                name={`true-false-${index}`}
                value="true"
                checked={answers[index] === "true"}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                disabled={showResults}
              />{" "}
              Adevărat
            </label>

            <br />

            <label>
              <input
                type="radio"
                name={`true-false-${index}`}
                value="false"
                checked={answers[index] === "false"}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                disabled={showResults}
              />{" "}
              Fals
            </label>

            {showResults && (
              <p className={isCorrect ? "correct" : "incorrect"}>
                {isCorrect
                  ? "✔ Corect"
                  : `✘ Greșit. Răspuns corect: ${
                      item.correctAnswer === "true" ? "Adevărat" : "Fals"
                    }`}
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

export default TrueFalseTest;
