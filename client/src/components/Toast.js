import React from 'react';

export default function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="toast-banner">
      <span>{message}</span>
      <button className="toast-close" onClick={onClose}>&times;</button>
    </div>
  );
}
