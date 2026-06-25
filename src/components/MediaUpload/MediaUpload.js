import React, { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";
import "./MediaUpload.css";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_AUDIO_SIZE = 10 * 1024 * 1024;

const MediaUpload = ({ media, setMedia }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (event, type) => {
    const file = event.target.files[0];
    if (!file) return;

    if (type === "image" && file.size > MAX_IMAGE_SIZE) {
      alert("Imaginea este prea mare. Maxim 2 MB.");
      return;
    }

    if (type === "audio" && file.size > MAX_AUDIO_SIZE) {
      alert("Fișierul audio este prea mare. Maxim 10 MB.");
      return;
    }

    if (type === "image" && !file.type.startsWith("image/")) {
      alert("Te rog selectează o imagine.");
      return;
    }

    if (type === "audio" && !file.type.startsWith("audio/")) {
      alert("Te rog selectează un fișier audio.");
      return;
    }

    try {
      setIsUploading(true);

      const filePath = `test-media/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, filePath);

      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);

      setMedia({
        type,
        url,
        name: file.name,
        size: file.size,
        path: filePath,
      });

      alert("Fișierul media a fost încărcat.");
    } catch (error) {
      console.error("Eroare la încărcarea fișierului:", error);
      alert("A apărut o eroare la încărcarea fișierului.");
    } finally {
      setIsUploading(false);
    }
  };

  const removeMedia = () => {
    setMedia(null);
  };

  return (
    <div className="media-upload">
      <label>Material media opțional</label>

      <div className="media-buttons">
        <label className="media-button">
          🖼 Imagine
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "image")}
          />
        </label>

        <label className="media-button">
          🎧 Audio
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => handleFileChange(e, "audio")}
          />
        </label>
      </div>

      {isUploading && <p className="media-status">Se încarcă...</p>}

      {media && (
        <div className="media-preview">
          <p>
            <strong>Fișier:</strong> {media.name}
          </p>

          {media.type === "image" && (
            <img src={media.url} alt="Material atașat" />
          )}

          {media.type === "audio" && (
            <audio controls src={media.url}>
              Browserul nu suportă player audio.
            </audio>
          )}

          <button type="button" onClick={removeMedia}>
            Elimină media
          </button>
        </div>
      )}
    </div>
  );
};

export default MediaUpload;
