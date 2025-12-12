import React, { useState } from "react";
import "./TextAnnotator.css";
import AnnotationPopup from "./AnnotationPopup";
import AnnotatedText from "./AnnotatedText";
import { exportAnnotationsToJSONL } from "../utils/exportAnnotations";

const labels = [
  { id: "person", name: "Персона", color: "#ffeb3b" },
  { id: "date", name: "Дата", color: "#90caf9" },
  { id: "org", name: "Организация", color: "#a5d6a7" },
  { id: "cost", name: "Цена", color: "red" },
];

const TextAnnotator = () => {
  const [text, setText] = useState("");
  const [annotations, setAnnotations] = useState([]);

  const [popup, setPopup] = useState({
    visible: false,
    x: 0,
    y: 0,
    text: "",
    start: null,
    end: null,
  });

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      setText(ev.target.result);
      setAnnotations([]);
    };
    reader.readAsText(file, "UTF-8");
  };

  const addAnnotation = (ann) => {
    setAnnotations((prev) => {
      const existing = prev.find(
        (a) => a.start === ann.start && a.end === ann.end
      );
      if (existing) {
        const updated = {
          ...existing,
          labels: Array.from(new Set([...existing.labels, ...ann.labels])),
        };
        return prev.map((a) => (a === existing ? updated : a));
      }
      return [...prev, ann];
    });
  };

  const handleSelectText = () => {
    const selection = window.getSelection();
    if (!selection || selection.toString().trim().length === 0) {
      setPopup((p) => ({ ...p, visible: false }));
      return;
    }

    const selectedStr = selection.toString();
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const fullRange = range.cloneRange();
    const container = document.getElementById("text-content");
    if (!container) return;
    fullRange.selectNodeContents(container);

    const fullText = fullRange.toString();
    const start = fullText.indexOf(selectedStr);
    if (start === -1) return;
    const end = start + selectedStr.length;

    setPopup({
      visible: true,
      x: rect.right + window.scrollX,
      y: rect.top + window.scrollY,
      text: selectedStr,
      start,
      end,
    });
  };

  const handleSelectLabelFromPopup = (labelId) => {
    if (popup.start == null || popup.end == null) return;

    const labelObj = labels.find((l) => l.id === labelId);

    const newAnnotation = {
      id: Date.now(),
      text: popup.text,
      start: popup.start,
      end: popup.end,
      labels: [labelId],
      color: labelObj?.color,
    };

    addAnnotation(newAnnotation);
    setPopup((p) => ({ ...p, visible: false }));
    window.getSelection()?.removeAllRanges();
  };

  const exportJSONL = () => {
    if (!text || !annotations.length) return;
    exportAnnotationsToJSONL(text, annotations);
  };

  return (
    <div className="annotator">
      <h2>Аннотация текста</h2>

      <input
        type="file"
        accept=".txt"
        onChange={handleFileUpload}
        aria-label="file-input"
      />

      <button onClick={exportJSONL} disabled={!text || !annotations.length}>
        Экспорт JSONL
      </button>

      <div
        id="text-content"
        data-testid="text-content"
        className="text-content"
        onMouseUp={handleSelectText}
      >
        <AnnotatedText text={text} annotations={annotations} />
      </div>

      <div className="ann-list">
        <h3>Аннотации:</h3>
        {annotations.map((a) => (
          <div key={a.id}>
            <strong>{a.text}</strong> [{a.start}–{a.end}] →{" "}
            {a.labels.join(", ")}
          </div>
        ))}
      </div>

      {popup.visible && (
        <AnnotationPopup
          x={popup.x}
          y={popup.y}
          labels={labels}
          onSelect={handleSelectLabelFromPopup}
          onClose={() => setPopup((p) => ({ ...p, visible: false }))}
        />
      )}
    </div>
  );
};

export default TextAnnotator;
