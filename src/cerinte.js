import React, { useState } from "react";

const Cerinte = () => {
  const [user, setUser] = useState({
    name: "",
    email: "",
  });

  const [answers, setAnswers] = useState({
    r1: "",
    r2: "",
    r3: "",
    r4: "",
    r5: "",
    r6: "",
    r7: "",
  });

  const correctAnswers = {
    r1: "modificării comportamentului uman",
    r2: "sunt foarte fericiți",
    r3: "The Times",
    r4: "multe tabieturi",
    r5: "afecțiuni",
    r6: "devieri de comportament",
    r7: "0728111222",
  };

  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const handleInputChange = (name, value) => {
    setAnswers({ ...answers, [name]: value });
  };

  const handleUserInputChange = (name, value) => {
    setUser({ ...user, [name]: value });
  };

  const isAnswerCorrect = (question) => {
    return (
      answers[question].toLowerCase() === correctAnswers[question].toLowerCase()
    );
  };

  const compareAnswers = () => {
    let currentScore = 0;

    const results = Object.keys(answers).map((question) => {
      const isCorrect = isAnswerCorrect(question);

      if (isCorrect) {
        currentScore += 1; // Acordăm 1 punct pentru fiecare răspuns corect
      }

      return {
        question,
        answer: answers[question],
        result: isCorrect ? "✔" : "⚠ " + correctAnswers[question],
      };
    });

    setScore(currentScore);
    setShowResults(true);
  };

  const handleCompareAnswers = () => {
    compareAnswers();
  };

  const handleTryAgain = () => {
    setUser({ name: "", email: "" });
    setAnswers({ r1: "", r2: "", r3: "", r4: "", r5: "", r6: "", r7: "" });
    setShowResults(false);
    setScore(0);
  };

  return (
    <div>
      {/* Secțiunea de înregistrare utilizator */}
      <div style={{ marginUpper: "200px" }}>
        <h4>
          <label style={{ marginRight: "10px" }}>
            Nume:
            <input
              type="text"
              value={user.name}
              onChange={(e) => handleUserInputChange("name", e.target.value)}
            />
          </label>
          <label>
            Email:
            <input
              type="text"
              value={user.email}
              onChange={(e) => handleUserInputChange("email", e.target.value)}
            />
          </label>
          <div style={{ marginBottom: "40px" }}></div>
        </h4>
      </div>

      <form>
        <p>
          Pisicile sunt foarte stresate din cauza{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r1") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r1}
              onChange={(e) => handleInputChange("r1", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r1") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r1") && (
              <strong style={{ color: "red" }}>{correctAnswers.r1}</strong>
            )}
          </span>
        </p>

        <p>
          Realizatorul emisiunii crede că în timpul pandemiei cățeii{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r2") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r2}
              onChange={(e) => handleInputChange("r2", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r2") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r2") && (
              <strong style={{ color: "red" }}>{correctAnswers.r2}</strong>
            )}
          </span>
        </p>

        <p>
          Studiul despre pisicile stresate a fost publicat în{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r3") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r3}
              onChange={(e) => handleInputChange("r3", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r3") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r3") && (
              <strong style={{ color: "red" }}>{correctAnswers.r3}</strong>
            )}
          </span>
        </p>

        <p>
          Pisicile sunt animale care au{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r4") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r4}
              onChange={(e) => handleInputChange("r4", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r4") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r4") && (
              <strong style={{ color: "red" }}>{correctAnswers.r4}</strong>
            )}
          </span>
        </p>

        <p>
          O asistentă veterinară declară că pisicile se confruntă acum cu mai
          multe
          <span
            style={{
              color: showResults && isAnswerCorrect("r5") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r5}
              onChange={(e) => handleInputChange("r5", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r5") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r5") && (
              <strong style={{ color: "red" }}>{correctAnswers.r5}</strong>
            )}
          </span>
          legate de stres.
        </p>

        <p>
          Din cauza stresului, pisicile au tot felul de{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r6") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r6}
              onChange={(e) => handleInputChange("r6", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r6") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r6") && (
              <strong style={{ color: "red" }}>{correctAnswers.r6}</strong>
            )}
          </span>
        </p>

        <p>
          Mesajele (de preferat audio) sunt așteptate la numărul de telefon{" "}
          <span
            style={{
              color: showResults && isAnswerCorrect("r7") ? "green" : "inherit",
            }}
          >
            <input
              type="text"
              value={answers.r7}
              onChange={(e) => handleInputChange("r7", e.target.value)}
            />
            {showResults && (isAnswerCorrect("r7") ? " ✔" : " ⚠ ")}
            {showResults && !isAnswerCorrect("r7") && (
              <strong style={{ color: "red" }}>{correctAnswers.r7}</strong>
            )}
          </span>
        </p>

        <button
          type="button"
          onClick={handleCompareAnswers}
          disabled={
            !answers.r1 ||
            !answers.r2 ||
            !answers.r3 ||
            !answers.r4 ||
            !answers.r5 ||
            !answers.r6 ||
            !answers.r7
          }
        >
          Submit
        </button>

        {showResults && (
          <button type="button" onClick={handleTryAgain}>
            Încearcă din nou
          </button>
        )}

        {/* Afișarea punctajului */}
        {showResults && (
          <div>
            <h2>Punctaj obținut: {score} puncte</h2>
          </div>
        )}
      </form>
    </div>
  );
};

export default Cerinte;
