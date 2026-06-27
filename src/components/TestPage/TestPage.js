import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import sections from "../../data/sections";
import {
  DropdownTest,
  FillBlanksTest,
  TrueFalseTest,
  SelectionTest,
  RephraseTest,
  MatchingTest,
  DragToBlanksTest,
  OrderingTest,
  TextTransformTest,
} from "./renderers";
import "./TestPage.css";
import "../StudentPanel/StudentPanel.css";

const domains = [
  { id: "gramatica", title: "Gramatică", route: "/student/gramatica" },
  { id: "text-scris", title: "Citire", route: "/student/text-scris" },
  { id: "discurs-oral", title: "Ascultare", route: "/student/discurs-oral" },
  { id: "vocabular", title: "Vocabular", route: "/student/vocabular" },
];

const TestPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTest = async () => {
      try {
        const docRef = doc(db, "tests", testId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setTest({
            id: docSnap.id,
            ...docSnap.data(),
          });
        }
      } catch (error) {
        console.error("Eroare la încărcarea testului:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTest();
  }, [testId]);

  if (isLoading) {
    return <p>Se încarcă testul...</p>;
  }

  if (!test) {
    return <p>Testul nu a fost găsit.</p>;
  }

  const renderDomainNav = () => (
    <div className="student-domain-nav">
      {domains.map((domain) => (
        <button
          key={domain.id}
          type="button"
          className={
            domain.id === test?.domain
              ? "student-domain-nav-button active"
              : "student-domain-nav-button"
          }
          onClick={() => navigate(domain.route)}
        >
          {domain.title}
        </button>
      ))}
    </div>
  );

  const renderTestContent = () => (
    <>
      <h1>{test.title}</h1>

      <div className="test-meta">
        <span>Nivel: {test.levels?.join(", ") || "-"}</span>
        <span>Exerciții: {test.items?.length || 0}</span>
        {test.teacherName && (
          <span>
            Realizat de:{" "}
            <button
              type="button"
              className="test-author-link"
              onClick={() =>
                navigate(`/student/profesori?highlight=${test.teacherId}`)
              }
            >
              {test.teacherName}
            </button>
          </span>
        )}
      </div>

      <p className="test-requirement">{test.requirement}</p>
      {test.readingText && (
        <div className="reading-text-display">{test.readingText}</div>
      )}

      {test.media?.type === "image" && (
        <div className="test-media">
          <img
            src={test.media.url}
            alt={test.media.name}
            className="test-image"
          />
        </div>
      )}

      {test.media?.type === "audio" && (
        <div className="test-media">
          <audio controls className="test-audio">
            <source src={test.media.url} />
            Browserul nu suportă redarea audio.
          </audio>
        </div>
      )}

      {test.type === "dropdown" && <DropdownTest test={test} />}
      {test.type === "fill-blanks" && <FillBlanksTest test={test} />}
      {test.type === "true-false" && <TrueFalseTest test={test} />}
      {test.type === "selectie" && <SelectionTest test={test} />}
      {test.type === "rephrase" && <RephraseTest test={test} />}
      {test.type === "matching" && <MatchingTest test={test} />}
      {test.type === "drag-to-blanks" && <DragToBlanksTest test={test} />}
      {test.type === "ordering" && <OrderingTest test={test} />}
      {test.type === "text-transform" && <TextTransformTest test={test} />}

      {test.type !== "dropdown" &&
        test.type !== "fill-blanks" &&
        test.type !== "true-false" &&
        test.type !== "selectie" &&
        test.type !== "rephrase" &&
        test.type !== "matching" &&
        test.type !== "drag-to-blanks" &&
        test.type !== "ordering" &&
        test.type !== "text-transform" && (
          <p>Acest tip de test va fi implementat ulterior.</p>
        )}
    </>
  );

  if (test.domain === "gramatica") {
    return (
      <div className="test-page grammar-test-page">
        {renderDomainNav()}

        <div className="grammar-test-layout">
          <aside className="grammar-sidebar">
            {sections.map((section) => (
              <button
                key={section.id}
                className={
                  section.id === test.section
                    ? "grammar-nav-item active"
                    : "grammar-nav-item"
                }
                onClick={() => navigate(`/student/gramatica/${section.id}`)}
              >
                {section.title}
              </button>
            ))}
          </aside>

          <main className="grammar-test-main">{renderTestContent()}</main>
        </div>
      </div>
    );
  }

  return (
    <div className="test-page">
      {renderDomainNav()}

      {renderTestContent()}
    </div>
  );
};

export default TestPage;
