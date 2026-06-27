import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import sections from "../../data/sections";
import "./StudentPanel.css";

import gramaticaImg from "../../assets/domains/gramatica1.png";
import citireImg from "../../assets/domains/citire1.png";
import ascultareImg from "../../assets/domains/ascultare1.png";
import vocabularImg from "../../assets/domains/vocabular1.png";

const domains = [
  {
    id: "gramatica",
    title: "Gramatică",
    image: gramaticaImg,
    route: "/student/gramatica",
  },
  {
    id: "text-scris",
    title: "Citire",
    image: citireImg,
    route: "/student/text-scris",
  },
  {
    id: "discurs-oral",
    title: "Ascultare",
    image: ascultareImg,
    route: "/student/discurs-oral",
  },
  {
    id: "vocabular",
    title: "Vocabular",
    image: vocabularImg,
    route: "/student/vocabular",
  },
];

const levelOrder = ["A1", "A2", "B1", "B2", "C1", "C2"];

const sortTestsByLevel = (testsList) => {
  return [...testsList].sort((a, b) => {
    const firstLevelA = a.levels?.[0] || "";
    const firstLevelB = b.levels?.[0] || "";

    return levelOrder.indexOf(firstLevelA) - levelOrder.indexOf(firstLevelB);
  });
};

const StudentPanel = () => {
  const navigate = useNavigate();
  const { domainId, sectionId } = useParams();

  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const renderDomainNav = () => (
    <div className="student-domain-nav">
      {domains.map((domain) => (
        <button
          key={domain.id}
          type="button"
          className={
            domain.id === domainId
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

  useEffect(() => {
    const loadTests = async () => {
      if (!domainId) return;
      if (domainId === "gramatica" && !sectionId) return;

      setIsLoading(true);

      try {
        const testsQuery =
          domainId === "gramatica"
            ? query(
                collection(db, "tests"),
                where("domain", "==", domainId),
                where("section", "==", sectionId),
                where("status", "==", "published"),
              )
            : query(
                collection(db, "tests"),
                where("domain", "==", domainId),
                where("status", "==", "published"),
              );

        const snapshot = await getDocs(testsQuery);

        const loadedTests = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTests(sortTestsByLevel(loadedTests));
      } catch (error) {
        console.error("Eroare la încărcarea testelor:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTests();
  }, [domainId, sectionId]);

  if (domainId === "gramatica" && !sectionId) {
    return (
      <div className="student-panel">
        {renderDomainNav()}

        <div className="grammar-sections-grid">
          {sections.map((section) => (
            <button
              key={section.id}
              className="grammar-section-card"
              onClick={() => navigate(`/student/gramatica/${section.id}`)}
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (domainId === "gramatica" && sectionId) {
    const currentSection = sections.find((section) => section.id === sectionId);

    return (
      <div className="student-panel student-tests-page">
        {renderDomainNav()}

        <div className="grammar-layout">
          <aside className="grammar-sidebar">
            {sections.map((section) => (
              <button
                key={section.id}
                className={
                  section.id === sectionId
                    ? "grammar-nav-item active"
                    : "grammar-nav-item"
                }
                onClick={() => navigate(`/student/gramatica/${section.id}`)}
              >
                {section.title}
              </button>
            ))}
          </aside>

          <main className="grammar-content">
            {isLoading && (
              <p className="empty-tests-message">Se încarcă testele...</p>
            )}

            {!isLoading && tests.length === 0 && (
              <p className="empty-tests-message">
                Nu există încă teste publicate pentru această secțiune.
              </p>
            )}

            {!isLoading && tests.length > 0 && (
              <div className="tests-list">
                {tests.map((test) => (
                  <button
                    key={test.id}
                    className="test-row"
                    onClick={() => navigate(`/student/test/${test.id}`)}
                  >
                    <span className="test-row-title">{test.title}</span>
                    <span className="test-row-levels">
                      {test.levels?.join(", ")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  if (domainId) {
    return (
      <div className="student-panel">
        {renderDomainNav()}

        {isLoading && (
          <p className="empty-tests-message">Se încarcă testele...</p>
        )}

        {!isLoading && tests.length === 0 && (
          <p className="empty-tests-message">
            Nu există încă teste publicate pentru această secțiune.
          </p>
        )}

        {!isLoading && tests.length > 0 && (
          <div className="tests-list">
            {tests.map((test) => (
              <button
                key={test.id}
                className="test-row"
                onClick={() => navigate(`/student/test/${test.id}`)}
              >
                <span className="test-row-title">{test.title}</span>
                <span className="test-row-levels">
                  {test.levels?.join(", ")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="student-panel">
      <div className="domains-grid">
        {domains.map((domain) => (
          <button
            key={domain.id}
            className="domain-card"
            onClick={() => navigate(domain.route)}
          >
            <div className="domain-image-wrap">
              <img src={domain.image} alt={domain.title} />
            </div>

            <div className="domain-title-overlay">{domain.title}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StudentPanel;
