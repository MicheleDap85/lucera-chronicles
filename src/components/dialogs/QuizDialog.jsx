import React from "react";

export function QuizDialog({ quiz, onAnswer }) {
  if (!quiz) return null;

  const { question, options } = quiz;

  return (
    <div className="overlay">
      <div className="dialog-box">
        <p>{question}</p>

        <div className="quiz-options">
          {options.map((opt, idx) => (
            <button key={idx} onClick={() => onAnswer(idx)}>
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
