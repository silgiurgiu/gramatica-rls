import React, { useEffect, useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";
import "./ExerciseForms.css";

const MAX_TEXT_LENGTH = 300;
const MAX_IMAGE_SIZE = 0.5 * 1024 * 1024;

const MatchingExerciseForm = ({ onSaveItem, onDirtyChange }) => {
  const [leftType, setLeftType] = useState("text");
  const [leftText, setLeftText] = useState("");
  const [leftImage, setLeftImage] = useState(null);
  const [rightText, setRightText] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const isDirty = leftText || leftImage || rightText;

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const handleImageUpload = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Te rog selectează o imagine.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      alert("Imaginea este prea mare. Maximum 0.5 MB.");
      return;
    }

    try {
      setIsUploading(true);

      const filePath = `matching-images/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, filePath);

      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);

      setLeftImage({
        url,
        name: file.name,
        size: file.size,
        path: filePath,
      });
    } catch (error) {
      console.error("Eroare la încărcarea imaginii:", error);
      alert("A apărut o eroare la încărcarea imaginii.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    if (leftType === "text" && !leftText.trim()) {
      alert("Completează elementul din coloana A.");
      return;
    }

    if (leftType === "image" && !leftImage) {
      alert("Încarcă imaginea pentru coloana A.");
      return;
    }

    if (!rightText.trim()) {
      alert("Completează elementul din coloana B.");
      return;
    }

    onSaveItem({
      leftType,
      leftText: leftType === "text" ? leftText.trim() : "",
      leftImage: leftType === "image" ? leftImage : null,
      rightText: rightText.trim(),
    });

    setLeftType("text");
    setLeftText("");
    setLeftImage(null);
    setRightText("");
  };

  return (
    <div className="exercise-form">
      <h4>Adaugă pereche în test</h4>

      <label>Tip element în coloana A</label>
      <select
        value={leftType}
        onChange={(e) => {
          setLeftType(e.target.value);
          setLeftText("");
          setLeftImage(null);
        }}
      >
        <option value="text">Text</option>
        <option value="image">Imagine</option>
      </select>

      {leftType === "text" && (
        <>
          <label>Element coloana A</label>
          <textarea
            value={leftText}
            maxLength={MAX_TEXT_LENGTH}
            onChange={(e) => setLeftText(e.target.value)}
            rows="3"
            placeholder="Cuvânt, enunț sau paragraf scurt"
          />
          <small>
            {leftText.length} / {MAX_TEXT_LENGTH} caractere
          </small>
        </>
      )}

      {leftType === "image" && (
        <>
          <label>Imagine coloana A</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e.target.files[0])}
          />

          {leftImage && (
            <div className="matching-image-preview">
              <img src={leftImage.url} alt={leftImage.name} />
              <p>{leftImage.name}</p>
            </div>
          )}
        </>
      )}

      <label>Element coloana B</label>
      <textarea
        value={rightText}
        maxLength={MAX_TEXT_LENGTH}
        onChange={(e) => setRightText(e.target.value)}
        rows="3"
        placeholder="Elementul care se potrivește cu A"
      />
      <small>
        {rightText.length} / {MAX_TEXT_LENGTH} caractere
      </small>

      {isUploading && <p>Se încarcă imaginea...</p>}

      <button onClick={handleSave} disabled={isUploading}>
        Salvează perechea
      </button>
    </div>
  );
};

export default MatchingExerciseForm;
