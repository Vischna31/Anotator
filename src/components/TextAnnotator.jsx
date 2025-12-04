import React, { useState } from "react";
import "./TextAnnotator.css";

const TextAnnotator = () => {
  const [text, setText] = useState("");// Хук функция которая будет хранить в text переменной импорт из txt файла SetText будет изменять text
  const [annotations, setAnnotations] = useState([]); // Массив объектов , по типу 1 объект одна анатация
  const [selectedLabel, setSelectedLabel] = useState("person");//метка выбрана пользователем (по умолчанию — "person")

  const labels = [ // Список меток которые доступны , у каждого свой id, name, color
    { id: "person", name: "Персона", color: "#ffeb3b" },
    { id: "date", name: "Дата", color: "#90caf9" },
    { id: "org", name: "Организация", color: "#a5d6a7" },
  ];

  const handleFileUpload = (e) => { // // Обработчик загрузки .txt файла , если произошел какое то изменения файла
    const file = e.target.files && e.target.files[0];//Список всех файлов(обычно 1 файл) и дальше он выбирает из списка первый файл
    if (!file) return;// Если файл не выбран то функция не работает Сделанно чтобы не выдовалась ошибка

    const reader = new FileReader(); // Чтения файла
    reader.onload = (event) => { // Когда файл полностью прочитан вызывается функция
      setText(event.target.result);// Для удобства файл перезаписывается в content
    };
    reader.readAsText(file, "UTF-8");
  };

  const addAnnotation = (ann) => {
    setAnnotations((prev) => [...prev, ann]);// prev — предыдущий массив аннотаций, возвращаем новый массив с добавленным объектом
  };

  const handleSelectText = () => {
    const selection = window.getSelection(); // Получение данных, дает нам объект выделения
    const selectedStr = selection.toString(); // текст, который выделяем

    if (!selectedStr.trim()) return; // Если пустоту выделил то выходим

    const range = selection.getRangeAt(0); // Получаем диапазон в котором у нас идет выделение
    const pre = range.cloneRange(); // Получаем копию диапазона для того чтобы можно было правильно выделять
    pre.selectNodeContents(document.getElementById("text-content"));

    const fullText = pre.toString(); // Получение полного текста
    // Объеденю , дальше идет начала и конец выделения в тексте 
    const start = fullText.indexOf(selectedStr);
    const end = start + selectedStr.length;
    // Анотация в которой нам передается ниже перечисления id текст начала конец выделения и тд
    const newAnnotation = {
      id: Date.now(),
      text: selectedStr,
      start,
      end,
      labels: [selectedLabel],
      color: labels.find((l) => l.id === selectedLabel)?.color,
    };

    addAnnotation(newAnnotation);
    selection.removeAllRanges();
  };

  const exportJSONL = () => {
    const lines = [];

    lines.push(JSON.stringify({ text })); // первая строка — весь текст который у нас передается
    lines.push( // Второе уже будет анотация с текстом
      JSON.stringify({
        annotations: annotations.map((a) => ({
          text: a.text,
          start: a.start,
          end: a.end,
          labels: a.labels,
        })),
      })
    );
    // Создание файлов
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    // Создаем ссылку и скачиваем файл и при клике
    const link = document.createElement("a");
    link.href = url;
    link.download = "annotations.jsonl";
    link.click();

    URL.revokeObjectURL(url);
  };

  const renderAnnotatedText = () => {
    if (!text) return null;

    const parts = [];
    let last = 0;

    const sorted = [...annotations].sort((a, b) => a.start - b.start);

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

  return (
    <div className="annotator">
      <h2>Аннотация текста</h2>

      {/* Загрузка файла */}
      <input type="file" accept=".txt" onChange={handleFileUpload} />

      {/* Выбор метки */}
      <select
        value={selectedLabel}
        onChange={(e) => setSelectedLabel(e.target.value)}
      >
        {labels.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </select>

      <button onClick={exportJSONL}>Экспорт JSONL</button>

      {/* Размечаемый текст */}
      <div
        id="text-content"
        style={{ whiteSpace: "pre-wrap", marginTop: "20px" }}
        onMouseUp={handleSelectText}
      >
        {renderAnnotatedText()}
      </div>

      {/* Лог аннотаций */}
      <div className="ann-list">
        <h3>Аннотации:</h3>
        {annotations.map((a) => (
          <div key={a.id}>
            <strong>{a.text}</strong> [{a.start}–{a.end}] →{" "}
            {a.labels.join(", ")}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TextAnnotator;