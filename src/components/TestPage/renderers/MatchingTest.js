import React, { useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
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

    if (oldIndex === -1 || newIndex === -1) return;

    setRightItems((prevItems) => {
      const updatedItems = [...prevItems];

      const movedItem = updatedItems[oldIndex];
      updatedItems[oldIndex] = updatedItems[newIndex];
      updatedItems[newIndex] = movedItem;

      return updatedItems;
    });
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
        <SortableContext
          items={rightItems.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="matching-mirror">
            <div className="matching-header">Coloana A</div>
            <div className="matching-header">Coloana B</div>

            {test.items.map((item, index) => {
              const rightItem = rightItems[index];
              const isCorrect = rightItem?.id === String(index);
              const correctAnswer = test.items[index]?.rightText;

              return (
                <React.Fragment key={index}>
                  <div className="matching-cell">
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

                  <div className="matching-right-row">
                    {rightItem && (
                      <SortableRightItem
                        item={rightItem}
                        showResults={showResults}
                      />
                    )}

                    {showResults && (
                      <span
                        className={
                          isCorrect
                            ? "matching-feedback correct"
                            : "matching-feedback incorrect"
                        }
                      >
                        {isCorrect ? "✔ Corect" : `✘ Corect: ${correctAnswer}`}
                      </span>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      {!showResults && (
        <button
          className="check-button matching-check-button"
          onClick={() => setShowResults(true)}
        >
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
