import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import "./TeacherTestsPage.css";

const TeacherTestsPage = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadTests = async () => {
      setIsLoading(true);

      try {
        const snapshot = await getDocs(collection(db, "tests"));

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
    };

    loadTests();
  }, []);

  return (
    <div className="teacher-tests-page">
      <div className="teacher-tests-header">
        <button
          type="button"
          className="teacher-back-button"
          onClick={() => navigate("/gram/profesor")}
        >
          ← Înapoi
        </button>

        <h1>Teste publicate</h1>
      </div>

      {isLoading && <p className="teacher-tests-message">Se încarcă...</p>}

      {!isLoading && tests.length === 0 && (
        <p className="teacher-tests-message">Nu există teste publicate.</p>
      )}

      {!isLoading && tests.length > 0 && (
        <div className="teacher-tests-list">
          {tests.map((test) => (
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
      )}
    </div>
  );
};

export default TeacherTestsPage;
