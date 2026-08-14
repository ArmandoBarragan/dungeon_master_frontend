import React from 'react';

export default function ThrowHistory({ history = [] }) {
  return (
    <div className="throw-history">
      <h4>Throw History</h4>
      <ul>
        {history.map((h, i) => (
          <li key={h.time || i}>[{new Date(h.time).toLocaleTimeString()}] {h.count}d{h.sides} => {h.total}</li>
        ))}
      </ul>
    </div>
  );
}
