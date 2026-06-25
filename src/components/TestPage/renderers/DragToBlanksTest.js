import React, { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";

const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);

const DraggableWord = ({ option, disabled }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: option.id,
    disabled,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: 0.9,
        zIndex: 1000,
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      style={style}
      className="drag-word"
      {...listeners}
      {...attributes}
      type="button"
    >
      {option.text}
    </button>
  );
};

const DroppableBlank = ({ id, children }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <span
      ref={setNodeRef}
      className={isOver ? "drag-blank drag-blank-over" : "drag-blank"}
    >
      {children}
    </span>
  );
};

const DroppableBank = ({ children }) => {
  const { setNodeRef, isOver } = useDroppable({ id: "bank" });

  return (
    <div
      ref={setNodeRef}
      className={isOver ? "word-bank word-bank-over" : "word-bank"}
    >
      {children}
    </div>
  );
};

const DragToBlanksTest = ({ test }) => {
  const item = test.items[0];

  const shuffledOptions = useMemo(
    () => shuffleArray(item.options),
    [item.options],
  );

  const [bankOptions, setBankOptions] = useState(shuffledOptions);
  const [blankValues, setBlankValues] = useState(item.blanks.map(() => null));
  const [showResults, setShowResults] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const findOption = (optionId) => {
    return item.options.find((option) => option.id === optionId);
  };

  const removeFromBank = (optionId) => {
    setBankOptions((prev) => prev.filter((option) => option.id !== optionId));
  };

  const addToBank = (optionId) => {
    const option = findOption(optionId);
    if (!option) return;

    setBankOptions((prev) => {
      if (prev.some((bankItem) => bankItem.id === optionId)) return prev;
      return [...prev, option];
    });
  };

  const removeFromBlank = (optionId) => {
    setBlankValues((prev) =>
      prev.map((value) => (value === optionId ? null : value)),
    );
  };

  const handleDragEnd = ({ active, over }) => {
    if (showResults || !over) return;

    const draggedId = active.id;
    const targetId = over.id;

    if (targetId === "bank") {
      removeFromBlank(draggedId);
      addToBank(draggedId);
      return;
    }

    if (!String(targetId).startsWith("blank-")) return;

    const targetIndex = Number(String(targetId).replace("blank-", ""));
    const currentInTarget = blankValues[targetIndex];

    setBlankValues((prev) => {
      const updated = [...prev];

      const sourceBlankIndex = updated.findIndex(
        (value) => value === draggedId,
      );

      if (sourceBlankIndex !== -1) {
        updated[sourceBlankIndex] = null;
      } else {
        removeFromBank(draggedId);
      }

      if (currentInTarget && currentInTarget !== draggedId) {
        addToBank(currentInTarget);
      }

      updated[targetIndex] = draggedId;
      return updated;
    });
  };

  const score = item.blanks.filter(
    (blank, blankIndex) => blankValues[blankIndex] === blank.correctOptionId,
  ).length;

  const allFilled = item.blanks.every((_, index) => blankValues[index]);

  return (
    <div>
      <div className="test-item">
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="drag-to-blanks-layout">
            <div className="drag-text-block">
              {item.parts.map((part, partIndex) => (
                <React.Fragment key={partIndex}>
                  <span>{part}</span>

                  {partIndex < item.blanks.length && (
                    <span className="blank-result-wrapper">
                      <DroppableBlank id={`blank-${partIndex}`}>
                        {blankValues[partIndex] ? (
                          <DraggableWord
                            option={findOption(blankValues[partIndex])}
                            disabled={showResults}
                          />
                        ) : (
                          <span className="blank-placeholder">
                            spațiu {partIndex + 1}
                          </span>
                        )}
                      </DroppableBlank>

                      {showResults && (
                        <span
                          className={
                            blankValues[partIndex] ===
                            item.blanks[partIndex].correctOptionId
                              ? "blank-feedback correct"
                              : "blank-feedback incorrect"
                          }
                        >
                          {blankValues[partIndex] ===
                          item.blanks[partIndex].correctOptionId
                            ? "✔"
                            : `✘ ${item.blanks[partIndex].correctAnswer}`}
                        </span>
                      )}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {!showResults && (
              <DroppableBank>
                {bankOptions.map((option) => (
                  <DraggableWord key={option.id} option={option} />
                ))}
              </DroppableBank>
            )}
          </div>
        </DndContext>

        {!showResults && !allFilled && (
          <small>Completează toate spațiile libere.</small>
        )}
      </div>

      {!showResults && (
        <button
          className="check-button"
          onClick={() => setShowResults(true)}
          disabled={!allFilled}
        >
          Verifică răspunsurile
        </button>
      )}

      {showResults && (
        <div className="result-box">
          <h3>
            Punctaj: {score} / {item.blanks.length}
          </h3>

          <button
            onClick={() => {
              setBankOptions(shuffledOptions);
              setBlankValues(item.blanks.map(() => null));
              setShowResults(false);
            }}
          >
            Încearcă din nou
          </button>
        </div>
      )}
    </div>
  );
};

export default DragToBlanksTest;
