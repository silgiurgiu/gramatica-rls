import React, { useEffect, useState } from "react";
import "./ExerciseForms.css";

const DropdownExerciseForm = ({
  onSaveItem,
  onDirtyChange,
  initialData = null,
  submitLabel = "Salvează exercițiul",
}) => {
  const [beforeText, setBeforeText] = useState(initialData?.beforeText || "");
  const [options, setOptions] = useState(
    initialData?.options?.join(", ") || "",
  );
  const [correctAnswer, setCorrectAnswer] = useState(
    initialData?.correctAnswer || "",
  );
  const [afterText, setAfterText] = useState(initialData?.afterText || "");

  const isDirty =
    beforeText !== (initialData?.beforeText || "") ||
    options !== (initialData?.options?.join(", ") || "") ||
    correctAnswer !== (initialData?.correctAnswer || "") ||
    afterText !== (initialData?.afterText || "");

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleSave = () => {
    if (!options.trim() || !correctAnswer.trim() || !afterText.trim()) {
      alert(
        "Completează dropdownul, răspunsul corect și textul de după dropdown.",
      );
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
      beforeText: beforeText.trim(),
      afterText: afterText.trim(),
      options: optionsArray,
      correctAnswer: correctAnswer.trim(),
    });

    if (!initialData) {
      setBeforeText("");
      setOptions("");
      setCorrectAnswer("");
      setAfterText("");
    }
  };

  return (
    <div className="exercise-form">
      <h4>
        {initialData ? "Editează exercițiul" : "Adaugă exercițiu în test"}
      </h4>

      <label>Text înainte de dropdown, opțional</label>
      <input
        type="text"
        value={beforeText}
        onChange={(e) => setBeforeText(e.target.value)}
        placeholder="Poate rămâne gol"
      />

      <label>Variante dropdown, separate prin virgulă</label>
      <input
        type="text"
        value={options}
        onChange={(e) => setOptions(e.target.value)}
        placeholder="Ex: merg, merge, mergem"
      />

      <label>Răspuns corect</label>
      <input
        type="text"
        value={correctAnswer}
        onChange={(e) => setCorrectAnswer(e.target.value)}
        placeholder="Ex: merg"
      />

      <label>Text după dropdown</label>
      <input
        type="text"
        value={afterText}
        onChange={(e) => setAfterText(e.target.value)}
        placeholder="Ex: la școală."
      />

      <div className="exercise-preview">
        <strong>Previzualizare:</strong>
        <p>
          {beforeText && <>{beforeText} </>}
          <select disabled>
            <option>{correctAnswer || "alege"}</option>
          </select>{" "}
          {afterText || "..."}
        </p>
      </div>

      <button onClick={handleSave}>{submitLabel}</button>
    </div>
  );
};

export default DropdownExerciseForm;
