import React from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import "./TeacherNavBar.css";

const TeacherNavBar = ({
  rightActions = null,
  showPublishedButton = true,
  showNewTestButton = true,
}) => {
  const navigate = useNavigate();
  const { teacherProfile, isAdmin } = useAuth();

  return (
    <div className="teacher-navbar">
      <div className="teacher-account-row">
        <strong>{teacherProfile?.name || "Profesor"}</strong>

        {isAdmin && <span className="teacher-admin-badge">ADMIN</span>}

        <button
          type="button"
          className="teacher-profile-link"
          onClick={() => navigate(`/profesor/profil/${teacherProfile?.id}`)}
        >
          Profil
        </button>

        <button
          type="button"
          className="teacher-logout-small"
          onClick={async () => {
            await signOut(auth);
            navigate("/profesor/login");
          }}
        >
          Delogare
        </button>
      </div>

      <div className="teacher-nav-bar">
        <div className="teacher-nav-left">
          {showPublishedButton && (
            <button
              type="button"
              onClick={() => navigate("/gram/profesor/teste")}
            >
              Teste publicate
            </button>
          )}

          {showNewTestButton && (
            <button type="button" onClick={() => navigate("/gram/profesor")}>
              Test nou
            </button>
          )}
        </div>

        <div className="teacher-nav-right">{rightActions}</div>
      </div>
    </div>
  );
};

export default TeacherNavBar;
