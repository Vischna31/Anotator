import React from "react";

const AnnotatedText = ({ text, annotations }) => { // Получаем  строку текста и  массив анотации
  if (!text) return null; 

  const parts = []; // Создание массива parts
  let last = 0; // докуда уже разобран текст 

  const sorted = [...annotations].sort((a, b) => a.start - b.start); // сортировка анотаций от старта слева на право 

  sorted.forEach((ann, i) => { 
    if (ann.start > last) {
      parts.push(
        <span key={`t-${i}`}>{text.slice(last, ann.start)}</span>
      );
    }

    parts.push(
      <mark
        key={`a-${ann.id}`}
        style={{ backgroundColor: ann.color }}
        title={ann.labels.join(", ")}
      >
        {text.slice(ann.start, ann.end)}
      </mark>
    );

    last = ann.end;
  });

  if (last < text.length) {
    parts.push(<span key="end">{text.slice(last)}</span>);
  }

  return parts;
};

export default AnnotatedText;
