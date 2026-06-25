import React, { useState } from "react";

const MAX_LENGTH = 200;

const normalizeAnswer = (text) => {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
};

const RephraseTest = ({ test }) => {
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

  const getAlternativeAnswers = (item, index) => {
    const studentAnswer = normalizeAnswer(answers[index] || "");

    return item.correctAnswers.filter(
      (answer) => normalizeAnswer(answer) !== studentAnswer,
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
        const alternativeAnswers = getAlternativeAnswers(item, index);

        return (
          <div key={index} className="test-item">
            <p>
              <strong>{index + 1}.</strong> {item.statement}
            </p>

            <textarea
              value={answers[index] || ""}
              maxLength={MAX_LENGTH}
              onChange={(e) => handleAnswerChange(index, e.target.value)}
              disabled={showResults}
              placeholder="Scrie răspunsul aici"
              rows="3"
              className="rephrase-answer"
            />

            <small>
              {(answers[index] || "").length} / {MAX_LENGTH} caractere
            </small>

            {showResults && (
              <div className={isCorrect ? "correct" : "incorrect"}>
                {isCorrect ? (
                  <>
                    <p>✔ Corect</p>

                    {alternativeAnswers.length > 0 && (
                      <p>
                        De asemenea, răspuns corect:{" "}
                        {alternativeAnswers.join(", ")}
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    ✘ Greșit. Variante corecte: {item.correctAnswers.join(", ")}
                  </p>
                )}
              </div>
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

export default RephraseTest;
