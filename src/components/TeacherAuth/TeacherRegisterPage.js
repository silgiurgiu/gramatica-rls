import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import "./TeacherAuth.css";

const TeacherRegisterPage = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      alert("Completează numele, emailul și parola.");
      return;
    }

    if (password.length < 6) {
      alert("Parola trebuie să aibă minimum 6 caractere.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const user = userCredential.user;

      await setDoc(doc(db, "teachers", user.uid), {
        name: name.trim(),
        bio: bio.trim(),
        email: email.trim(),
        status: "pending",
        role: "teacher",
        createdAt: serverTimestamp(),
      });
      alert("Contul de profesor a fost creat.");
      navigate("/gram/profesor");
    } catch (error) {
      console.error("Eroare la crearea contului:", error);
      alert("A apărut o eroare la crearea contului.");
    }
  };

  return (
    <div className="teacher-auth-page">
      <form className="teacher-auth-card" onSubmit={handleRegister}>
        <h1>Cont profesor</h1>

        <label>Nume profesor</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Scurtă prezentare</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows="4"
        />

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

        <button type="submit">Creează cont</button>

        <p>
          Ai deja cont? <Link to="/profesor/login">Autentifică-te</Link>
        </p>
      </form>
    </div>
  );
};

export default TeacherRegisterPage;
