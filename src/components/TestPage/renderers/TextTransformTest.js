import React, { useState } from "react";

const normalizeAnswer = (text) => {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
};

const TextTransformTest = ({ test }) => {
  const item = test.items[0];

  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswerChange = (index, value) => {
    if (showResults) return;

    setAnswers({
      ...answers,
      [index]: value,
    });
  };

  const isCorrect = (target, index) => {
    const studentAnswer = normalizeAnswer(answers[index] || "");

    return target.correctAnswers.some(
      (answer) => normalizeAnswer(answer) === studentAnswer,
    );
  };

  const score = item.targets.filter((target, index) =>
    isCorrect(target, index),
  ).length;

  const allAnswered = item.targets.every((_, index) => answers[index]);

  return (
    <div>
      <div className="test-item">
        <div className="text-transform-block">
          {item.textParts.map((part, index) => (
            <React.Fragment key={index}>
              <span>{part}</span>

              {index < item.targets.length && (
                <span className="text-transform-answer-wrapper">
                  <span className="text-transform-prompt">
                    {item.targets[index].prompt}
                  </span>

                  <input
                    type="text"
                    value={answers[index] || ""}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                    disabled={showResults}
                    placeholder="răspuns"
                  />

                  {showResults && (
                    <span
                      className={
                        isCorrect(item.targets[index], index)
                          ? "blank-feedback correct"
                          : "blank-feedback incorrect"
                      }
                    >
                      {isCorrect(item.targets[index], index)
                        ? "✔"
                        : `✘ ${item.targets[index].correctAnswers.join(" / ")}`}
                    </span>
                  )}
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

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
            Punctaj: {score} / {item.targets.length}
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

export default TextTransformTest;
