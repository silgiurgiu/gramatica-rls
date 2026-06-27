import React, { useState } from "react";
import "./TeacherPanel.css";
import { useNavigate } from "react-router-dom";

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";

import domains from "../../data/domains";
import sections from "../../data/sections";
import levels from "../../data/levels";
import exerciseTypes from "../../data/exerciseTypes";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import TeacherNavBar from "../TeacherNavBar";

import {
  DropdownExerciseForm,
  FillBlanksExerciseForm,
  TrueFalseExerciseForm,
  SelectionExerciseForm,
  RephraseExerciseForm,
  MatchingExerciseForm,
  DragToBlanksExerciseForm,
  OrderingExerciseForm,
  TextTransformExerciseForm,
} from "../ExerciseForms";
import MediaUpload from "../MediaUpload";

const TeacherPanel = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [teacherProfile, setTeacherProfile] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [testTitle, setTestTitle] = useState("");
  const [requirement, setRequirement] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedLevels, setSelectedLevels] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [selectionOptionCount, setSelectionOptionCount] = useState(3);

  const [items, setItems] = useState([]);
  const [isCurrentItemDirty, setIsCurrentItemDirty] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [media, setMedia] = useState(null);
  const [singleItemDraft, setSingleItemDraft] = useState(null);
  const [readingText, setReadingText] = useState("");
  const [showReadingTextBox, setShowReadingTextBox] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/profesor/login");
        return;
      }

      setCurrentUser(user);
      const profileSnap = await getDoc(doc(db, "teachers", user.uid));

      if (profileSnap.exists()) {
        setTeacherProfile(profileSnap.data());
      }
      setCheckingAuth(false);
    });

    return unsubscribe;
  }, [navigate]);

  const selectedDomainData = domains.find(
    (domain) => domain.id === selectedDomain,
  );

  const shouldShowSections = selectedDomainData?.hasSections;

  const handleDomainChange = (value) => {
    setSelectedDomain(value);
    setSelectedSection("");
    setMedia(null);
  };

  const handleLevelChange = (level) => {
    setSelectedLevels((prevLevels) =>
      prevLevels.includes(level)
        ? prevLevels.filter((item) => item !== level)
        : [...prevLevels, level],
    );
  };

  const handleSaveItem = (item) => {
    if (
      selectedType === "drag-to-blanks" ||
      selectedType === "text-transform"
    ) {
      setItems([item]);
      setIsCurrentItemDirty(false);
      return;
    }

    if (items.length >= 30) {
      alert("Un test poate avea maximum 30 de exerciții.");
      return;
    }

    setItems((prevItems) => [...prevItems, item]);
    setIsCurrentItemDirty(false);
  };

  const hasRequiredData =
    testTitle &&
    requirement &&
    selectedDomain &&
    selectedLevels.length > 0 &&
    selectedType &&
    items.length >= 5 &&
    items.length <= 30 &&
    !isCurrentItemDirty &&
    (!shouldShowSections || selectedSection);

  const canPublish = !isPublishing;

  const resetForm = () => {
    setTestTitle("");
    setRequirement("");
    setSelectedDomain("");
    setSelectedSection("");
    setSelectedLevels([]);
    setSelectedType("");
    setItems([]);
    setSelectionOptionCount(3);
    setMedia(null);
    setIsCurrentItemDirty(false);
    setReadingText("");
    setShowReadingTextBox(false);
  };

  const handlePublishTest = async () => {
    const finalItems =
      selectedType === "drag-to-blanks" || selectedType === "text-transform"
        ? singleItemDraft
          ? [singleItemDraft]
          : []
        : items;
    if (!testTitle) {
      alert("Completează titlul testului.");
      return;
    }

    if (!requirement) {
      alert("Completează cerința testului.");
      return;
    }

    if (!selectedDomain) {
      alert("Alege domeniul.");
      return;
    }

    if (shouldShowSections && !selectedSection) {
      alert("Alege capitolul.");
      return;
    }

    if (selectedLevels.length === 0) {
      alert("Alege cel puțin un nivel recomandat.");
      return;
    }

    if (!selectedType) {
      alert("Alege tipul exercițiului.");
      return;
    }

    if (selectedType === "drag-to-blanks") {
      if (finalItems.length !== 1) {
        alert("Completează exercițiul unic cu 5–30 spații libere.");
        return;
      }

      const blankCount = finalItems[0]?.blanks?.length || 0;

      if (blankCount < 5 || blankCount > 30) {
        alert("Exercițiul trebuie să aibă între 5 și 30 de spații libere.");
        return;
      }
    } else if (selectedType === "text-transform") {
      if (items.length !== 1) {
        alert(
          "Pentru acest tip de test trebuie salvat un singur text cu 5–30 elemente marcate.",
        );
        return;
      }

      const targetCount = items[0]?.targets?.length || 0;

      if (targetCount < 5 || targetCount > 30) {
        alert("Textul trebuie să aibă între 5 și 30 de elemente marcate.");
        return;
      }
    } else {
      if (items.length < 5) {
        alert("Adaugă minimum 5 exerciții.");
        return;
      }

      if (items.length > 30) {
        alert("Un test poate avea maximum 30 de exerciții.");
        return;
      }
    }

    if (
      isCurrentItemDirty &&
      selectedType !== "drag-to-blanks" &&
      selectedType !== "text-transform"
    ) {
      alert(
        "Ai un exercițiu început dar nesalvat. Salvează-l înainte de publicare.",
      );
      return;
    }
    const testData = {
      title: testTitle,
      requirement,
      media,
      domain: selectedDomain,
      section: shouldShowSections ? selectedSection : null,
      levels: selectedLevels,
      type: selectedType,
      selectionOptionCount,
      items: finalItems,
      status: "published",
      createdAt: serverTimestamp(),
      teacherId: currentUser.uid,
      teacherName: teacherProfile?.name || "",
      teacherBio: teacherProfile?.bio || "",
      readingText,
    };

    try {
      setIsPublishing(true);

      const docRef = await addDoc(collection(db, "tests"), testData);

      alert(`Testul a fost publicat în Firebase. ID: ${docRef.id}`);

      resetForm();
    } catch (error) {
      console.error("Eroare la publicarea testului:", error);
      alert("A apărut o eroare la publicarea testului.");
    } finally {
      setIsPublishing(false);
    }
  };
  const shouldShowMediaUpload =
    selectedDomain === "discurs-oral" || selectedDomain === "vocabular";
  const shouldShowReadingText = selectedDomain === "text-scris";

  if (checkingAuth) {
    return <p>Se verifică autentificarea...</p>;
  }
  if (teacherProfile?.status !== "approved") {
    return (
      <div className="teacher-panel">
        <TeacherNavBar pageTitle="Test nou" showNewTestButton={false} />
        <p>Contul tău de profesor așteaptă aprobarea administratorului.</p>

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
    );
  }

  return (
    <div className="teacher-panel">
      <TeacherNavBar showNewTestButton={false} />

      <h1 className="teacher-title">Test nou</h1>

      <div className="teacher-form-card">
        <div className="form-group full-width">
          <label>Titlu test</label>
          <input
            type="text"
            value={testTitle}
            onChange={(e) => setTestTitle(e.target.value)}
            placeholder="Ex: Test cu forme corecte ale pronumelui"
          />
        </div>

        <div className="form-group full-width">
          <label>Enunțul exercițiului</label>
          <textarea
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="Ex: Alege forma corectă pentru fiecare enunț."
            rows="3"
          />
          {shouldShowMediaUpload && (
            <>
              <p className="media-teacher-note">
                Puteți atașa un fișier media doar dacă este necesar funcțional
                pentru test. Pentru Ascultare se recomandă fișiere audio, iar
                pentru Vocabular se recomandă imagini. Nu folosiți media doar
                pentru decor.
              </p>

              <MediaUpload media={media} setMedia={setMedia} />
            </>
          )}

          {shouldShowReadingText && (
            <div className="reading-text-section">
              <button
                type="button"
                className="add-reading-text-button"
                onClick={() => setShowReadingTextBox((prev) => !prev)}
              >
                {showReadingTextBox ? "Ascunde textul" : "Adaugă text"}
              </button>

              {showReadingTextBox && (
                <div className="reading-text-box">
                  <label>Text pentru citire</label>
                  <textarea
                    value={readingText}
                    onChange={(e) => setReadingText(e.target.value)}
                    placeholder="Introdu aici textul integral pentru exercițiul de citire."
                    rows="12"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Domeniu</label>
            <select
              value={selectedDomain}
              onChange={(e) => handleDomainChange(e.target.value)}
            >
              <option value="" disabled hidden>
                Alege domeniul
              </option>

              {domains.map((domain) => (
                <option key={domain.id} value={domain.id}>
                  {domain.title}
                </option>
              ))}
            </select>
          </div>

          {shouldShowSections && (
            <div className="form-group">
              <label>Capitol</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
              >
                <option value="" disabled hidden>
                  Alege capitolul
                </option>

                {sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="bottom-row">
          <div className="form-group levels-box">
            <label>Nivel recomandat</label>

            <div className="levels-grid">
              {levels.map((level) => (
                <label key={level} className="level-option">
                  <input
                    type="checkbox"
                    checked={selectedLevels.includes(level)}
                    onChange={() => handleLevelChange(level)}
                  />
                  {level}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group test-type-box">
            <label>Tip test</label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setItems([]);
                setSingleItemDraft(null);
                setSelectionOptionCount(3);
                setIsCurrentItemDirty(false);
              }}
            >
              <option value="" disabled hidden>
                Alege tipul testului
              </option>

              {exerciseTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedType === "dropdown" && (
        <DropdownExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "fill-blanks" && (
        <FillBlanksExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "true-false" && (
        <TrueFalseExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "rephrase" && (
        <RephraseExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}
      {selectedType === "matching" && (
        <MatchingExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "drag-to-blanks" && (
        <DragToBlanksExerciseForm
          onItemChange={(item) => {
            setSingleItemDraft(item);
            setItems(item ? [item] : []);
          }}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "ordering" && (
        <OrderingExerciseForm
          onSaveItem={handleSaveItem}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "text-transform" && (
        <TextTransformExerciseForm
          onItemChange={(item) => {
            setSingleItemDraft(item);
            setItems(item ? [item] : []);
          }}
          onDirtyChange={setIsCurrentItemDirty}
        />
      )}

      {selectedType === "selectie" && (
        <>
          <div className="exercise-form">
            <label>Număr variante de răspuns pentru acest test</label>

            <select
              value={selectionOptionCount}
              onChange={(e) => setSelectionOptionCount(Number(e.target.value))}
              disabled={items.length > 0}
            >
              <option value={3}>3 variante</option>
              <option value={4}>4 variante</option>
              <option value={5}>5 variante</option>
            </select>

            {items.length > 0 && (
              <p>
                Numărul de variante nu mai poate fi modificat după salvarea
                primului exercițiu.
              </p>
            )}
          </div>

          <SelectionExerciseForm
            optionCount={selectionOptionCount}
            onSaveItem={handleSaveItem}
            onDirtyChange={setIsCurrentItemDirty}
          />
        </>
      )}

      {selectedType &&
        selectedType !== "dropdown" &&
        selectedType !== "fill-blanks" &&
        selectedType !== "true-false" &&
        selectedType !== "selectie" &&
        selectedType !== "rephrase" &&
        selectedType !== "matching" &&
        selectedType !== "drag-to-blanks" &&
        selectedType !== "ordering" &&
        selectedType !== "text-transform" && (
          <div className="exercise-form">
            <h4>
              Formularul pentru acest tip de test va fi construit ulterior.
            </h4>
          </div>
        )}
      {selectedType !== "drag-to-blanks" &&
        selectedType !== "text-transform" && (
          <div className="saved-items-panel">
            <h4>Exerciții salvate: {items.length} / 30</h4>

            {selectedType === "drag-to-blanks" && items.length === 0 && (
              <p>Adaugă un exercițiu cu minimum 5 spații libere.</p>
            )}

            {selectedType === "drag-to-blanks" &&
              items.length === 1 &&
              items[0]?.blanks?.length < 5 && (
                <p>
                  Mai sunt necesare {5 - items[0].blanks.length} spații libere
                  pentru publicare.
                </p>
              )}

            {selectedType !== "drag-to-blanks" && items.length < 5 && (
              <p>
                Mai sunt necesare {5 - items.length} exerciții pentru publicare.
              </p>
            )}

            {items.map((item, index) => (
              <div key={index} className="saved-item">
                <strong>{index + 1}.</strong>{" "}
                {selectedType === "dropdown" && (
                  <>
                    {item.beforeText} ___ {item.afterText}
                  </>
                )}
                {selectedType === "fill-blanks" && (
                  <>
                    {item.beforeText} ___ {item.afterText}
                  </>
                )}
                {selectedType === "true-false" && (
                  <>
                    {item.statement} —{" "}
                    <em>
                      {item.correctAnswer === "true" ? "Adevărat" : "Fals"}
                    </em>
                  </>
                )}
                {selectedType === "selectie" && (
                  <>
                    {item.statement} —{" "}
                    <em>Răspuns corect: {item.correctAnswer}</em>
                  </>
                )}
                {selectedType === "rephrase" && (
                  <>
                    {item.statement} —{" "}
                    <em>
                      Variante corecte: {item.correctAnswers?.join(" / ")}
                    </em>
                  </>
                )}
                {selectedType === "matching" && (
                  <>
                    {item.leftType === "text" ? item.leftText : "Imagine"} —{" "}
                    <em>{item.rightText}</em>
                  </>
                )}
                {selectedType === "ordering" && (
                  <>
                    {item.sentence} —{" "}
                    <em>{item.correctAnswers?.length} variante corecte</em>
                  </>
                )}
                {selectedType === "text-transform" && (
                  <>
                    Exercițiu unic salvat —{" "}
                    <em>{item.targets?.length} cuvinte marcate</em>
                  </>
                )}
                {selectedType === "drag-to-blanks" && (
                  <>
                    Exercițiu unic salvat —{" "}
                    <em>{item.blanks?.length} spații libere</em>
                    <p className="saved-item-preview">
                      {item.textWithBlanks?.slice(0, 180)}
                      {item.textWithBlanks?.length > 180 ? "..." : ""}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

      <button
        className="publish-button"
        onClick={handlePublishTest}
        disabled={isPublishing}
      >
        {isPublishing ? "Se publică..." : "Publică test"}
      </button>
    </div>
  );
};

export default TeacherPanel;
