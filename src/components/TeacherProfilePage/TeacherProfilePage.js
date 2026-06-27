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
import TeacherNavBar from "../TeacherNavBar";
import "./TeacherProfilePage.css";

const TeacherProfilePage = () => {
  const navigate = useNavigate();
  const { teacherId } = useParams();

  const [teacher, setTeacher] = useState(null);
  const [stats, setStats] = useState({
    testsCount: 0,
    exercisesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const teacherSnap = await getDoc(doc(db, "teachers", teacherId));

        if (!teacherSnap.exists()) {
          alert("Profilul profesorului nu a fost găsit.");
          navigate("/gram/profesor");
          return;
        }

        const teacherData = {
          id: teacherSnap.id,
          ...teacherSnap.data(),
        };

        setTeacher(teacherData);

        const testsQuery = query(
          collection(db, "tests"),
          where("teacherId", "==", teacherId),
          where("status", "==", "published"),
        );

        const testsSnap = await getDocs(testsQuery);

        const tests = testsSnap.docs.map((docItem) => docItem.data());

        const exercisesCount = tests.reduce((total, test) => {
          return total + (test.items?.length || 0);
        }, 0);

        setStats({
          testsCount: tests.length,
          exercisesCount,
        });
      } catch (error) {
        console.error("Eroare la încărcarea profilului:", error);
        alert("A apărut o eroare la încărcarea profilului.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [teacherId, navigate]);

  if (isLoading) {
    return <p className="teacher-profile-message">Se încarcă profilul...</p>;
  }

  if (!teacher) {
    return <p className="teacher-profile-message">Profilul nu există.</p>;
  }

  return (
    <div className="teacher-profile-page">
      <TeacherNavBar />

      <div className="teacher-profile-card">
        <h1>Profil profesor</h1>

        <h2>
          {teacher.name}
          {teacher.role === "admin" && (
            <span className="teacher-profile-badge">admin</span>
          )}
        </h2>

        <p className="teacher-profile-email">{teacher.email}</p>

        <div className="teacher-profile-section">
          <h3>Prezentare</h3>
          <p>{teacher.bio || "Profesorul nu a completat încă o prezentare."}</p>
        </div>

        <div className="teacher-profile-section">
          <h3>Status</h3>
          <p>
            {teacher.status === "approved"
              ? "Profesor aprobat"
              : teacher.status}
          </p>
        </div>

        <div className="teacher-profile-stats">
          <div>
            <strong>{stats.testsCount}</strong>
            <span>teste publicate</span>
          </div>

          <div>
            <strong>{stats.exercisesCount}</strong>
            <span>exerciții create</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfilePage;
