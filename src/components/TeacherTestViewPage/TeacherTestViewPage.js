import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../firebase";
import "./TeacherTestViewPage.css";

const TeacherTestViewPage = () => {
  const navigate = useNavigate();
  const { testId } = useParams();

  const [test, setTest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTest = async () => {
      try {
        const testRef = doc(db, "tests", testId);
        const snapshot = await getDoc(testRef);

        if (!snapshot.exists()) {
          alert("Testul nu a fost găsit.");
          navigate("/gram/profesor/teste");
          return;
        }

        setTest({
          id: snapshot.id,
          ...snapshot.data(),
        });
      } catch (error) {
        console.error("Eroare la încărcarea testului:", error);
        alert("A apărut o eroare la încărcarea testului.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTest();
  }, [testId, navigate]);
  const handleDeleteTest = async () => {
    const confirmed = window.confirm(
      "Sigur vrei să ștergi definitiv acest test? Această acțiune nu poate fi anulată.",
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "tests", test.id));
      alert("Testul a fost șters.");
      navigate("/gram/profesor/teste");
    } catch (error) {
      console.error("Eroare la ștergerea testului:", error);
      alert("A apărut o eroare la ștergerea testului.");
    }
  };
  const renderItemPreview = (item, index) => {
    if (test.type === "dropdown") {
      return (
        <>
          {item.beforeText} ___ {item.afterText}
        </>
      );
    }

    if (test.type === "fill-blanks") {
      return (
        <>
          {item.beforeText} ___ {item.afterText}
        </>
      );
    }

    if (test.type === "true-false") {
      return (
        <>
          {item.statement} —{" "}
          <em>{item.correctAnswer === "true" ? "Adevărat" : "Fals"}</em>
        </>
      );
    }

    if (test.type === "selectie") {
      return (
        <>
          {item.statement} — <em>Răspuns corect: {item.correctAnswer}</em>
        </>
      );
    }

    if (test.type === "rephrase") {
      return (
        <>
          {item.statement} —{" "}
          <em>Variante corecte: {item.correctAnswers?.join(" / ")}</em>
        </>
      );
    }

    if (test.type === "matching") {
      return (
        <>
          {item.leftType === "text" ? item.leftText : "Imagine"} —{" "}
          <em>{item.rightText}</em>
        </>
      );
    }

    if (test.type === "ordering") {
      return (
        <>
          {item.sentence} —{" "}
          <em>{item.correctAnswers?.length} variante corecte</em>
        </>
      );
    }

    if (test.type === "drag-to-blanks") {
      return (
        <>
          Exercițiu unic cu spații libere —{" "}
          <em>{item.blanks?.length} spații</em>
          <p className="teacher-view-preview-text">
            {item.textWithBlanks?.slice(0, 220)}
            {item.textWithBlanks?.length > 220 ? "..." : ""}
          </p>
        </>
      );
    }

    if (test.type === "text-transform") {
      return (
        <>
          Exercițiu unic de transformare —{" "}
          <em>{item.targets?.length} elemente marcate</em>
        </>
      );
    }

    return "Exercițiu";
  };

  if (isLoading) {
    return <p className="teacher-view-message">Se încarcă testul...</p>;
  }

  if (!test) {
    return <p className="teacher-view-message">Testul nu există.</p>;
  }

  return (
    <div className="teacher-test-view-page">
      <div className="teacher-view-header">
        <button
          type="button"
          className="teacher-view-back-button"
          onClick={() => navigate("/gram/profesor/teste")}
        >
          ← Înapoi
        </button>

        <h1>{test.title}</h1>

        <div className="teacher-view-actions">
          <button
            type="button"
            onClick={() => navigate(`/gram/profesor/edit/${test.id}`)}
          >
            Editează
          </button>

          <button
            type="button"
            onClick={() => navigate(`/gram/profesor/duplicate/${test.id}`)}
          >
            Duplică
          </button>

          <button
            type="button"
            className="teacher-delete-test-button"
            onClick={handleDeleteTest}
          >
            Șterge test
          </button>
        </div>
      </div>

      <div className="teacher-view-card">
        <p className="teacher-view-requirement">{test.requirement}</p>

        {test.media?.type === "image" && (
          <div className="teacher-view-media">
            <img src={test.media.url} alt={test.media.name} />
          </div>
        )}

        {test.media?.type === "audio" && (
          <div className="teacher-view-media">
            <audio controls>
              <source src={test.media.url} />
              Browserul nu suportă redarea audio.
            </audio>
          </div>
        )}

        <div className="teacher-view-info">
          <span>Tip: {test.type}</span>
          <span>Nivel: {test.levels?.join(", ") || "-"}</span>
          <span>Exerciții: {test.items?.length || 0}</span>
        </div>
      </div>

      <div className="teacher-view-items">
        {test.items?.map((item, index) => (
          <div key={index} className="teacher-view-item">
            <strong>{index + 1}.</strong>{" "}
            <span>{renderItemPreview(item, index)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeacherTestViewPage;
