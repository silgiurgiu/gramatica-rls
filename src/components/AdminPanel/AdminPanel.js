import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import "./AdminPanel.css";

const AdminPanel = () => {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [approvedTeachers, setApprovedTeachers] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [isLoadingTests, setIsLoadingTests] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isLoadingTeachers, setIsLoadingTeachers] = useState(false);

  const loadTeachers = async () => {
    setIsLoadingTeachers(true);

    try {
      const pendingQuery = query(
        collection(db, "teachers"),
        where("status", "==", "pending"),
      );

      const approvedQuery = query(
        collection(db, "teachers"),
        where("status", "==", "approved"),
      );

      const [pendingSnapshot, approvedSnapshot] = await Promise.all([
        getDocs(pendingQuery),
        getDocs(approvedQuery),
      ]);

      setPendingTeachers(
        pendingSnapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        })),
      );

      setApprovedTeachers(
        approvedSnapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        })),
      );
    } catch (error) {
      console.error("Eroare la încărcarea profesorilor:", error);
      alert("A apărut o eroare la încărcarea profesorilor.");
    } finally {
      setIsLoadingTeachers(false);
    }
  };
  const loadTests = async () => {
    setIsLoadingTests(true);

    try {
      const snapshot = await getDocs(collection(db, "tests"));

      const loadedTests = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      setAllTests(loadedTests);
    } catch (error) {
      console.error("Eroare la încărcarea testelor:", error);
      alert("A apărut o eroare la încărcarea testelor.");
    } finally {
      setIsLoadingTests(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCheckingAuth(false);
        navigate("/profesor/login");
        return;
      }

      try {
        const profileSnap = await getDoc(doc(db, "teachers", user.uid));

        if (!profileSnap.exists()) {
          setAccessDenied(true);
          return;
        }

        const profile = profileSnap.data();

        if (profile.role !== "admin" || profile.status !== "approved") {
          setAccessDenied(true);
          return;
        }

        setAdminProfile(profile);
        await loadTeachers();
        await loadTests();
      } catch (error) {
        console.error("Eroare la verificarea administratorului:", error);
        setAccessDenied(true);
      } finally {
        setCheckingAuth(false);
      }
    });

    return unsubscribe;
  }, [navigate]);

  const handleApproveTeacher = async (teacherId) => {
    try {
      await updateDoc(doc(db, "teachers", teacherId), {
        status: "approved",
        role: "teacher",
      });

      alert("Profesorul a fost aprobat.");
      loadTeachers();
    } catch (error) {
      console.error("Eroare la aprobarea profesorului:", error);
      alert("A apărut o eroare la aprobarea profesorului.");
    }
  };

  const handleRejectTeacher = async (teacherId) => {
    const confirmed = window.confirm(
      "Sigur vrei să respingi această cerere? Profilul profesorului va fi șters.",
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "teachers", teacherId));

      alert("Cererea a fost respinsă.");
      loadTeachers();
    } catch (error) {
      console.error("Eroare la respingerea profesorului:", error);
      alert("A apărut o eroare la respingerea profesorului.");
    }
  };

  const handleBlockTeacher = async (teacherId) => {
    const confirmed = window.confirm(
      "Sigur vrei să blochezi acest profesor? Nu va mai putea intra în zona profesorului.",
    );

    if (!confirmed) return;

    try {
      await updateDoc(doc(db, "teachers", teacherId), {
        status: "blocked",
      });

      alert("Profesorul a fost blocat.");
      loadTeachers();
    } catch (error) {
      console.error("Eroare la blocarea profesorului:", error);
      alert("A apărut o eroare la blocarea profesorului.");
    }
  };
  const handleDeleteTest = async (testId) => {
    const confirmed = window.confirm(
      "Sigur vrei să ștergi definitiv acest test?",
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "tests", testId));

      alert("Testul a fost șters.");
      loadTests();
    } catch (error) {
      console.error("Eroare la ștergerea testului:", error);
      alert("A apărut o eroare la ștergerea testului.");
    }
  };

  const formatDate = (value) => {
    if (!value?.toDate) return "dată necunoscută";

    return value.toDate().toLocaleDateString("ro-RO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (checkingAuth) {
    return <p className="admin-message">Se verifică accesul...</p>;
  }

  if (accessDenied) {
    return (
      <div className="admin-panel">
        <p className="admin-message">Acces interzis.</p>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <div>
          <h1>Panou administrator</h1>
          <p>
            Logat ca: <strong>{adminProfile?.name}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            await signOut(auth);
            navigate("/profesor/login");
          }}
        >
          Delogare
        </button>
      </div>

      <div className="admin-card">
        <h2>Profesori în așteptare</h2>

        {isLoadingTeachers && <p>Se încarcă profesorii...</p>}

        {!isLoadingTeachers && pendingTeachers.length === 0 && (
          <p>Nu există cereri în așteptare.</p>
        )}

        {!isLoadingTeachers &&
          pendingTeachers.map((teacher) => (
            <div key={teacher.id} className="admin-teacher-row">
              <div>
                <strong>{teacher.name}</strong>
                <p>{teacher.email}</p>
                {teacher.bio && <p>{teacher.bio}</p>}
              </div>

              <div className="admin-actions">
                <button
                  type="button"
                  onClick={() => handleApproveTeacher(teacher.id)}
                >
                  Aprobă
                </button>

                <button
                  type="button"
                  className="admin-danger-button"
                  onClick={() => handleRejectTeacher(teacher.id)}
                >
                  Respinge
                </button>
              </div>
            </div>
          ))}
      </div>

      <div className="admin-card">
        <h2>Profesori activi</h2>

        {isLoadingTeachers && <p>Se încarcă profesorii...</p>}

        {!isLoadingTeachers && approvedTeachers.length === 0 && (
          <p>Nu există profesori aprobați.</p>
        )}

        {!isLoadingTeachers &&
          approvedTeachers.map((teacher) => (
            <div key={teacher.id} className="admin-teacher-row">
              <div>
                <strong>
                  {teacher.name}
                  {teacher.role === "admin" ? " (administrator)" : ""}
                </strong>
                <p>{teacher.email}</p>
                {teacher.bio && <p>{teacher.bio}</p>}
              </div>

              <div className="admin-actions">
                {teacher.role !== "admin" && (
                  <button
                    type="button"
                    className="admin-danger-button"
                    onClick={() => handleBlockTeacher(teacher.id)}
                  >
                    Blochează
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      <div className="admin-card">
        <h2>Administrare teste</h2>

        {isLoadingTests && <p>Se încarcă testele...</p>}

        {!isLoadingTests && allTests.length === 0 && (
          <p>Nu există teste publicate.</p>
        )}

        {!isLoadingTests &&
          allTests.map((test) => (
            <div key={test.id} className="admin-test-row">
              <button
                type="button"
                className="admin-test-title-button"
                onClick={() => navigate(`/gram/profesor/teste/${test.id}`)}
              >
                <strong>{test.title}</strong>

                <span>
                  Autor: {test.teacherName || "necunoscut"} · Adăugat la:{" "}
                  {formatDate(test.createdAt)}
                </span>
              </button>

              <button
                type="button"
                className="admin-danger-button"
                onClick={() => handleDeleteTest(test.id)}
              >
                Șterge
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};

export default AdminPanel;
