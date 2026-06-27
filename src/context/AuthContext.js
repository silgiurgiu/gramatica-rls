import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [teacherProfile, setTeacherProfile] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (!user) {
        setTeacherProfile(null);
        setIsAuthLoading(false);
        return;
      }

      try {
        const profileSnap = await getDoc(doc(db, "teachers", user.uid));

        if (profileSnap.exists()) {
          setTeacherProfile({
            id: profileSnap.id,
            ...profileSnap.data(),
          });
        } else {
          setTeacherProfile(null);
        }
      } catch (error) {
        console.error("Eroare la încărcarea profilului:", error);
        setTeacherProfile(null);
      } finally {
        setIsAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        teacherProfile,
        isAuthLoading,
        isAdmin: teacherProfile?.role === "admin",
        isApproved: teacherProfile?.status === "approved",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
