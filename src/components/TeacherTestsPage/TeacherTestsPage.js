import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../firebase";

import domains from "../../data/domains";
import "./TeacherTestsPage.css";
import TeacherNavBar from "../TeacherNavBar";

const levelOrder = ["A1", "A2", "B1", "B2", "C1", "C2"];

const TeacherTestsPage = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/profesor/login");
        return;
      }

      setCurrentUser(user);
      setCheckingAuth(false);
      setIsLoading(true);

      try {
        const testsQuery = query(
          collection(db, "tests"),
          where("teacherId", "==", user.uid),
        );

        const snapshot = await getDocs(testsQuery);

        const loadedTests = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTests(loadedTests);
      } catch (error) {
        console.error("Eroare la încărcarea testelor:", error);
        alert("A apărut o eroare la încărcarea testelor.");
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, [navigate]);

  const getTestsByDomain = (domainId) => {
    return tests
      .filter((test) => test.domain === domainId)
      .sort((a, b) => {
        const firstLevelA = a.levels?.[0] || "";
        const firstLevelB = b.levels?.[0] || "";

        return (
          levelOrder.indexOf(firstLevelA) - levelOrder.indexOf(firstLevelB)
        );
      });
  };
  if (checkingAuth) {
    return (
      <p className="teacher-tests-message">Se verifică autentificarea...</p>
    );
  }

  return (
    <div className="teacher-tests-page">
      <TeacherNavBar pageTitle="Teste publicate" showPublishedButton={false} />
      <h1 className="teacher-tests-title">Teste publicate</h1>

      {isLoading && <p className="teacher-tests-message">Se încarcă...</p>}

      {!isLoading && tests.length === 0 && (
        <p className="teacher-tests-message">Nu există teste publicate.</p>
      )}

      {!isLoading &&
        domains.map((domain) => {
          const domainTests = getTestsByDomain(domain.id);

          if (domainTests.length === 0) return null;

          return (
            <div key={domain.id} className="teacher-domain-section">
              <h2>{domain.title}</h2>

              <div className="teacher-tests-list">
                {domainTests.map((test) => (
                  <button
                    key={test.id}
                    type="button"
                    className="teacher-test-row"
                    onClick={() => navigate(`/gram/profesor/teste/${test.id}`)}
                  >
                    <span className="teacher-test-title">{test.title}</span>

                    <span className="teacher-test-levels">
                      {test.levels?.join(", ") || "-"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default TeacherTestsPage;
