import React from "react";

export function DialogBox({ text, onClose }) {
  return (
    <div className="overlay">
      <div className="dialog-box">
        <p>{text}</p>
        <button onClick={onClose}>Chiudi</button>
      </div>
    </div>
  );
}
