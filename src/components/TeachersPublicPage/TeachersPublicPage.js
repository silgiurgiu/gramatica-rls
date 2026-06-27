import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import "./TeachersPublicPage.css";

const TeachersPublicPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightedTeacherId = searchParams.get("highlight");

  const [teachers, setTeachers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        const teachersQuery = query(
          collection(db, "teachers"),
          where("status", "==", "approved"),
        );

        const snapshot = await getDocs(teachersQuery);

        const loadedTeachers = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));

        setTeachers(loadedTeachers);
      } catch (error) {
        console.error("Eroare la încărcarea profesorilor:", error);
        alert("A apărut o eroare la încărcarea profesorilor.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTeachers();
  }, []);

  if (isLoading) {
    return <p className="teachers-public-message">Se încarcă profesorii...</p>;
  }

  return (
    <div className="teachers-public-page">
      <h1>Profesori colaboratori</h1>

      <p className="teachers-public-intro">
        Acești profesori contribuie la dezvoltarea exercițiilor interactive
        disponibile pe platformă.
      </p>

      {teachers.length === 0 && (
        <p className="teachers-public-message">
          Nu există încă profesori aprobați.
        </p>
      )}

      <div className="teachers-public-grid">
        {teachers.map((teacher) => {
          const isHighlighted = teacher.id === highlightedTeacherId;

          return (
            <button
              key={teacher.id}
              type="button"
              className={
                isHighlighted
                  ? "teacher-public-card highlighted"
                  : "teacher-public-card"
              }
              onClick={() => navigate(`/student/profesori/${teacher.id}`)}
            >
              <h2>
                {teacher.name}
                {teacher.role === "admin" && (
                  <span className="teacher-public-badge">admin</span>
                )}
              </h2>

              <p className="teacher-public-email">{teacher.email}</p>

              <p className="teacher-public-bio">
                {teacher.bio || "Profesorul nu a completat încă o prezentare."}
              </p>

              {isHighlighted && (
                <span className="teacher-public-current">
                  Autorul testului deschis
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TeachersPublicPage;
