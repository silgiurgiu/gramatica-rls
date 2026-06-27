import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";

import domains from "../../data/domains";
import sections from "../../data/sections";
import levels from "../../data/levels";
import {
  TrueFalseExerciseForm,
  FillBlanksExerciseForm,
  DropdownExerciseForm,
  SelectionExerciseForm,
  RephraseExerciseForm,
  OrderingExerciseForm,
  MatchingExerciseForm,
  DragToBlanksExerciseForm,
  TextTransformExerciseForm,
} from "../ExerciseForms";

import "./TeacherEditPage.css";
import TeacherNavBar from "../TeacherNavBar";

const TeacherEditPage = () => {
  const navigate = useNavigate();
  const { testId } = useParams();

  const [test, setTest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState(null);
  const [isEditingItemDirty, setIsEditingItemDirty] = useState(false);

  const selectedDomainData = domains.find(
    (domain) => domain.id === test?.domain,
  );

  const shouldShowSections = selectedDomainData?.hasSections;

  useEffect(() => {
    const loadTest = async () => {
      try {
        const testRef = doc(db, "tests", testId);
        const snapshot = await getDoc(testRef);

        if (!snapshot.exists()) {
          alert("Testul nu a fost găsit.");
          navigate("/gram/profesor/teste");
          return;
        }

        setTest({
          id: snapshot.id,
          ...snapshot.data(),
        });
      } catch (error) {
        console.error("Eroare la încărcarea testului:", error);
        alert("A apărut o eroare la încărcarea testului.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTest();
  }, [testId, navigate]);

  const updateField = (field, value) => {
    setTest((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLevelChange = (level) => {
    setTest((prev) => {
      const currentLevels = prev.levels || [];

      return {
        ...prev,
        levels: currentLevels.includes(level)
          ? currentLevels.filter((item) => item !== level)
          : [...currentLevels, level],
      };
    });
  };

  const handleDomainChange = (value) => {
    setTest((prev) => ({
      ...prev,
      domain: value,
      section: "",
      media: null,
    }));
  };

  const handleDeleteItem = (indexToDelete) => {
    const confirmed = window.confirm("Sigur vrei să ștergi acest exercițiu?");
    if (!confirmed) return;

    setTest((prev) => ({
      ...prev,
      items: prev.items.filter((_, index) => index !== indexToDelete),
    }));
  };

  const handleSaveTest = async () => {
    if (!test.title?.trim()) {
      alert("Completează titlul testului.");
      return;
    }

    if (!test.requirement?.trim()) {
      alert("Completează cerința testului.");
      return;
    }

    if (!test.domain) {
      alert("Alege domeniul.");
      return;
    }

    if (shouldShowSections && !test.section) {
      alert("Alege capitolul.");
      return;
    }

    if (!test.levels || test.levels.length === 0) {
      alert("Alege cel puțin un nivel.");
      return;
    }

    if (!test.items || test.items.length === 0) {
      alert("Testul trebuie să conțină exerciții.");
      return;
    }

    try {
      setIsSaving(true);

      await updateDoc(doc(db, "tests", testId), {
        title: test.title,
        requirement: test.requirement,
        domain: test.domain,
        section: shouldShowSections ? test.section : null,
        levels: test.levels,
        media: test.media || null,
        items: test.items,
        updatedAt: serverTimestamp(),
      });

      alert("Testul a fost actualizat.");
      navigate(`/gram/profesor/teste/${testId}`);
    } catch (error) {
      console.error("Eroare la salvarea testului:", error);
      alert("A apărut o eroare la salvarea testului.");
    } finally {
      setIsSaving(false);
    }
  };
  const handleUpdateItem = (indexToUpdate, updatedItem) => {
    setTest((prev) => ({
      ...prev,
      items: prev.items.map((item, index) =>
        index === indexToUpdate ? updatedItem : item,
      ),
    }));

    setEditingItemIndex(null);
    setIsEditingItemDirty(false);
  };
  const renderItemPreview = (item, index) => {
    if (test.type === "dropdown" || test.type === "fill-blanks") {
      return (
        <>
          {item.beforeText} ___ {item.afterText}
        </>
      );
    }

    if (test.type === "true-false") {
      return (
        <>
          {item.statement} —{" "}
          <em>{item.correctAnswer === "true" ? "Adevărat" : "Fals"}</em>
        </>
      );
    }

    if (test.type === "selectie") {
      return (
        <>
          {item.statement} — <em>{item.correctAnswer}</em>
        </>
      );
    }

    if (test.type === "rephrase") {
      return (
        <>
          {item.statement} — <em>{item.correctAnswers?.join(" / ")}</em>
        </>
      );
    }

    if (test.type === "matching") {
      return (
        <>
          {item.leftType === "text" ? item.leftText : "Imagine"} —{" "}
          <em>{item.rightText}</em>
        </>
      );
    }

    if (test.type === "ordering") {
      return (
        <>
          {item.sentence} —{" "}
          <em>{item.correctAnswers?.length} variante corecte</em>
        </>
      );
    }

    if (test.type === "drag-to-blanks") {
      return (
        <>
          Exercițiu unic — <em>{item.blanks?.length} spații</em>
        </>
      );
    }

    if (test.type === "text-transform") {
      return (
        <>
          Exercițiu unic — <em>{item.targets?.length} elemente marcate</em>
        </>
      );
    }

    return "Exercițiu";
  };

  if (isLoading) {
    return <p className="teacher-edit-message">Se încarcă testul...</p>;
  }

  if (!test) {
    return <p className="teacher-edit-message">Testul nu există.</p>;
  }

  return (
    <div className="teacher-edit-page">
      <TeacherNavBar
        pageTitle="Editare test"
        rightActions={
          <button
            type="button"
            className="teacher-edit-save-button"
            onClick={handleSaveTest}
            disabled={isSaving}
          >
            {isSaving ? "Se salvează..." : "Salvează"}
          </button>
        }
      />

      <h1 className="teacher-edit-title">Editează test</h1>

      <div className="teacher-edit-card">
        <label>Titlu test</label>
        <input
          type="text"
          value={test.title || ""}
          onChange={(e) => updateField("title", e.target.value)}
        />

        <label>Cerință / enunț</label>
        <textarea
          value={test.requirement || ""}
          onChange={(e) => updateField("requirement", e.target.value)}
          rows="3"
        />

        <div className="teacher-edit-row">
          <div>
            <label>Domeniu</label>
            <select
              value={test.domain || ""}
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
            <div>
              <label>Capitol</label>
              <select
                value={test.section || ""}
                onChange={(e) => updateField("section", e.target.value)}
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

        <label>Nivel recomandat</label>
        <div className="teacher-edit-levels">
          {levels.map((level) => (
            <label key={level}>
              <input
                type="checkbox"
                checked={test.levels?.includes(level) || false}
                onChange={() => handleLevelChange(level)}
              />
              {level}
            </label>
          ))}
        </div>
      </div>

      <div className="teacher-edit-items">
        <h2>Exerciții</h2>

        {test.items?.map((item, index) => (
          <div key={index} className="teacher-edit-item">
            <div className="teacher-edit-item-top">
              <div>
                <strong>{index + 1}.</strong> {renderItemPreview(item, index)}
              </div>

              <div className="teacher-edit-item-actions">
                <button
                  type="button"
                  onClick={() => setEditingItemIndex(index)}
                >
                  Editează
                </button>

                <button type="button" onClick={() => handleDeleteItem(index)}>
                  Șterge
                </button>
              </div>
            </div>

            {editingItemIndex === index && test.type === "true-false" && (
              <div className="teacher-edit-inline-form">
                <TrueFalseExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "fill-blanks" && (
              <div className="teacher-edit-inline-form">
                <FillBlanksExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "dropdown" && (
              <div className="teacher-edit-inline-form">
                <DropdownExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "selectie" && (
              <div className="teacher-edit-inline-form">
                <SelectionExerciseForm
                  optionCount={
                    test.selectionOptionCount || item.options?.length || 3
                  }
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "rephrase" && (
              <div className="teacher-edit-inline-form">
                <RephraseExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "matching" && (
              <div className="teacher-edit-inline-form">
                <MatchingExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "text-transform" && (
              <div className="teacher-edit-inline-form">
                <TextTransformExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "drag-to-blanks" && (
              <div className="teacher-edit-inline-form">
                <DragToBlanksExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}

            {editingItemIndex === index && test.type === "ordering" && (
              <div className="teacher-edit-inline-form">
                <OrderingExerciseForm
                  initialData={item}
                  submitLabel="Salvează modificările"
                  onSaveItem={(updatedItem) =>
                    handleUpdateItem(index, updatedItem)
                  }
                  onDirtyChange={setIsEditingItemDirty}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeacherEditPage;
