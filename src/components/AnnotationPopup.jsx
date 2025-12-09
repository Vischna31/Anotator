import React, { useState } from "react";

const AnnotationPopup = ({ x, y, labels, onSelect, onClose }) => { // Получаем данные меню
  const [query, setQuery] = useState(""); // Поиск по полю , в будущем меток будет много

  const filtered = labels.filter((l) => // Отфилтрованный поиск по имени , весь список меток идет по имени
    l.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        background: "white",
        border: "1px solid #ccc",
        padding: "8px",
        borderRadius: "4px",
        zIndex: 1000,
      }}
    >
      <input
        type="text"
        placeholder="Поиск метки…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul
        style={{
          listStyle: "none",
          margin: "8px 0 0 0",
          padding: 0,
          maxHeight: 150,
          overflowY: "auto",
        }}
      >
        {filtered.map((l) => (
          <li
            key={l.id}
            style={{ cursor: "pointer", padding: "4px 0" }}
            onClick={() => onSelect(l.id)}
          >
            {l.name}
          </li>
        ))}
      </ul>
      <button style={{ marginTop: "8px" }} onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
};

export default AnnotationPopup;
