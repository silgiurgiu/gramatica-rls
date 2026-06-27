import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import "./TeacherAuth.css";

const TeacherLoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Completează emailul și parola.");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/gram/profesor");
    } catch (error) {
      console.error("Eroare la autentificare:", error);
      alert("Email sau parolă incorectă.");
    }
  };

  return (
    <div className="teacher-auth-page">
      <form className="teacher-auth-card" onSubmit={handleLogin}>
        <h1>Autentificare profesor</h1>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Parolă</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Intră în cont</button>

        <p>
          Nu ai cont? <Link to="/profesor/register">Creează cont</Link>
        </p>
      </form>
    </div>
  );
};

export default TeacherLoginPage;
