import React, { useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);

const SortableRightItem = ({ item, showResults }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.id, disabled: showResults });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: transform ? 0.9 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="matching-draggable-item"
      {...attributes}
      {...listeners}
    >
      {item.text}
    </div>
  );
};

const MatchingTest = ({ test }) => {
  const initialRightItems = useMemo(() => {
    return shuffleArray(
      test.items.map((item, index) => ({
        id: String(index),
        text: item.rightText,
      })),
    );
  }, [test.items]);

  const [rightItems, setRightItems] = useState(initialRightItems);
  const [showResults, setShowResults] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = rightItems.findIndex((item) => item.id === active.id);
    const newIndex = rightItems.findIndex((item) => item.id === over.id);

    setRightItems(arrayMove(rightItems, oldIndex, newIndex));
  };

  const score = test.items.filter(
    (_, index) => rightItems[index]?.id === String(index),
  ).length;

  return (
    <div className="matching-test">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="matching-mirror">
          <div className="matching-header">Coloana A</div>
          <div className="matching-header">Coloana B</div>

          <div className="matching-left-list">
            {test.items.map((item, index) => (
              <div key={index} className="matching-cell">
                <strong>{index + 1}.</strong>

                <div className="matching-content">
                  {item.leftType === "text" && <span>{item.leftText}</span>}

                  {item.leftType === "image" && item.leftImage && (
                    <img
                      src={item.leftImage.url}
                      alt={item.leftImage.name}
                      className="matching-student-image"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <SortableContext
            items={rightItems.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="matching-right-list">
              {rightItems.map((item, index) => {
                const isCorrect = item.id === String(index);

                return (
                  <div key={item.id} className="matching-right-row">
                    <SortableRightItem item={item} showResults={showResults} />

                    {showResults && (
                      <p className={isCorrect ? "correct" : "incorrect"}>
                        {isCorrect
                          ? "✔ Corect"
                          : `✘ Corect: ${
                              test.items[Number(item.id)].rightText
                            }`}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </SortableContext>
        </div>
      </DndContext>

      {!showResults && (
        <button className="check-button" onClick={() => setShowResults(true)}>
          Verifică răspunsurile
        </button>
      )}

      {showResults && (
        <div className="result-box">
          <h3>
            Punctaj: {score} / {test.items.length}
          </h3>

          <button
            onClick={() => {
              setRightItems(initialRightItems);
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

export default MatchingTest;
