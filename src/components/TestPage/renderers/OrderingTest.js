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
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const normalizeText = (text) => {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
};

const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const SortableWord = ({ word, disabled }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: word.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: transform ? 0.9 : 1,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      className="ordering-word"
      type="button"
      {...attributes}
      {...listeners}
    >
      {word.text}
    </button>
  );
};

const OrderingItem = ({ item, index, showResults }) => {
  const initialWords = useMemo(() => shuffleArray(item.words), [item.words]);
  const [words, setWords] = useState(initialWords);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const handleDragEnd = (event) => {
    if (showResults) return;

    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = words.findIndex((word) => word.id === active.id);
    const newIndex = words.findIndex((word) => word.id === over.id);

    setWords(arrayMove(words, oldIndex, newIndex));
  };

  const currentAnswer = words.map((word) => word.text).join(" ");

  const isCorrect = item.correctAnswers.some(
    (answer) => normalizeText(answer) === normalizeText(currentAnswer),
  );

  return (
    <div className="test-item">
      <p>
        <strong>{index + 1}.</strong> Ordonează cuvintele:
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={words.map((word) => word.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="ordering-word-list">
            {words.map((word) => (
              <SortableWord key={word.id} word={word} disabled={showResults} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {showResults && (
        <div className={isCorrect ? "correct" : "incorrect"}>
          {isCorrect ? (
            <p>✔ Corect</p>
          ) : (
            <p>✘ Greșit. Variante corecte: {item.correctAnswers.join(" / ")}</p>
          )}
        </div>
      )}
    </div>
  );
};

const OrderingTest = ({ test }) => {
  const [showResults, setShowResults] = useState(false);

  return (
    <div>
      {test.items.map((item, index) => (
        <OrderingItem
          key={index}
          item={item}
          index={index}
          showResults={showResults}
        />
      ))}

      {!showResults && (
        <button className="check-button" onClick={() => setShowResults(true)}>
          Verifică răspunsurile
        </button>
      )}

      {showResults && (
        <div className="result-box">
          <h3>Verificarea este afișată la fiecare exercițiu.</h3>

          <button onClick={() => setShowResults(false)}>
            Încearcă din nou
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderingTest;
