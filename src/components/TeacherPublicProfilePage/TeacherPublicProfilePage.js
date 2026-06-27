import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../firebase";
import "./TeacherPublicProfilePage.css";

const TeacherPublicProfilePage = () => {
  const navigate = useNavigate();
  const { teacherId } = useParams();

  const [teacher, setTeacher] = useState(null);
  const [teacherTests, setTeacherTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTeacherProfile = async () => {
      try {
        const teacherSnap = await getDoc(doc(db, "teachers", teacherId));

        if (!teacherSnap.exists()) {
          alert("Profilul profesorului nu a fost găsit.");
          navigate("/student/profesori");
          return;
        }

        setTeacher({
          id: teacherSnap.id,
          ...teacherSnap.data(),
        });

        const testsQuery = query(
          collection(db, "tests"),
          where("teacherId", "==", teacherId),
          where("status", "==", "published"),
        );

        const testsSnap = await getDocs(testsQuery);

        const loadedTests = testsSnap.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));

        setTeacherTests(loadedTests);
      } catch (error) {
        console.error("Eroare la încărcarea profilului:", error);
        alert("A apărut o eroare la încărcarea profilului.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTeacherProfile();
  }, [teacherId, navigate]);

  if (isLoading) {
    return (
      <p className="teacher-public-profile-message">Se încarcă profilul...</p>
    );
  }

  if (!teacher) {
    return (
      <p className="teacher-public-profile-message">Profilul nu există.</p>
    );
  }

  return (
    <div className="teacher-public-profile-page">
      <button
        type="button"
        className="teacher-public-back-button"
        onClick={() => navigate("/student/profesori")}
      >
        ← Profesori colaboratori
      </button>

      <div className="teacher-public-profile-card">
        <h1>{teacher.name}</h1>

        {teacher.role === "admin" && (
          <span className="teacher-public-profile-badge">admin</span>
        )}

        <p className="teacher-public-profile-email">{teacher.email}</p>

        <section>
          <h2>Prezentare</h2>
          <p>{teacher.bio || "Profesorul nu a completat încă o prezentare."}</p>
        </section>

        <section>
          <h2>Activitate pe platformă</h2>

          <div className="teacher-public-profile-stats">
            <div>
              <strong>{teacherTests.length}</strong>
              <span>teste publicate</span>
            </div>

            <div>
              <strong>
                {teacherTests.reduce(
                  (total, test) => total + (test.items?.length || 0),
                  0,
                )}
              </strong>
              <span>exerciții create</span>
            </div>
          </div>
        </section>
      </div>

      <div className="teacher-public-tests-card">
        <h2>Teste publicate de acest profesor</h2>

        {teacherTests.length === 0 && (
          <p>Acest profesor nu are încă teste publicate.</p>
        )}

        {teacherTests.length > 0 && (
          <div className="teacher-public-tests-list">
            {teacherTests.map((test) => (
              <button
                key={test.id}
                type="button"
                onClick={() => navigate(`/student/test/${test.id}`)}
              >
                <span>{test.title}</span>
                <small>{test.levels?.join(", ") || "-"}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherPublicProfilePage;
