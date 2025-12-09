import React, { useState } from "react";
import "./TextAnnotator.css";
import AnnotationPopup from "./AnnotationPopup";
import AnnotatedText from "./AnnotatedText";
import { exportAnnotationsToJSONL } from "../utils/exportAnnotations";


const TextAnnotator = () => {
  const [text, setText] = useState("");// Хук функция которая будет хранить в text переменной импорт из txt файла SetText будет изменять text
  const [annotations, setAnnotations] = useState([]); // Массив объектов , по типу 1 объект одна анатация

  const labels = [ // Список меток которые доступны , у каждого свой id, name, color
    { id: "person", name: "Персона", color: "#ffeb3b" },
    { id: "date", name: "Дата", color: "#90caf9" },
    { id: "org", name: "Организация", color: "#a5d6a7" },
    { id: "Cost", name: "Цена", color: "red" },
  ];

  const [popup, setPopup] = useState({// Хук функция которая представляет у нас меню для меток , так же выведено отдельно в другой компонент
    visible: false,
    x: 0,
    y: 0,
    text: "",
    start: null,
    end: null,
  });

  const handleFileUpload = (upload) => { // Обработчик загрузки .txt файла , если произошло какое то изменение файла
    const file = upload.target.files && upload.target.files[0];//Список всех файлов(обычно 1 файл) и дальше он выбирает из списка первый файл
    if (!file) return;// Если файл не выбран то функция не работает. Сделано чтобы не выдавалась ошибка

    const reader = new FileReader(); // Чтение файла
    reader.onload = (event) => { // Когда файл полностью прочитан вызывается функция
      setText(event.target.result);// Для удобства файл перезаписывается в text
      setAnnotations([]); // Сбрасываем старые аннотации при новом файле
    };
    reader.readAsText(file, "UTF-8");
  };

  const addAnnotation = (ann) => {
    setAnnotations(prev => {
      // ищем аннотацию с тем же диапазоном
      const existing = prev.find(
        a => a.start === ann.start && a.end === ann.end
      );
      if (existing) {
        // если уже есть — просто добавляем новую метку в labels, без дубликата
        const updated = {
          ...existing,
          labels: Array.from(new Set([...existing.labels, ...ann.labels])),
        };
        return prev.map(a =>
          a === existing ? updated : a
        );
      }
      // если нет — добавляем как новую
      return [...prev, ann];
    });
  };
  

  const handleSelectText = () => {
    const selection = window.getSelection(); // Получение данных, дает нам объект выделения
    if (!selection || selection.toString().trim().length === 0) {
      // Если пустоту выделил то прячем меню
      setPopup((p) => ({ ...p, visible: false }));
      return;
    }

    const selectedStr = selection.toString(); // текст, который выделяем
    const range = selection.getRangeAt(0); // Получаем диапазон в котором у нас идет выделение
    const rect = range.getBoundingClientRect(); // Координаты выделения для позиционирования попапа

    const pre = range.cloneRange(); // Получаем копию диапазона для того чтобы можно было правильно выделять
    const container = document.getElementById("text-content");
    if (!container) return;
    pre.selectNodeContents(container);

    const fullText = pre.toString(); // Получение полного текста
    // Дальше идет начало и конец выделения в тексте 
    const start = fullText.indexOf(selectedStr);
    if (start === -1) return;
    const end = start + selectedStr.length;

    // Сохраняем всё нужное для будущей аннотации и показываем попап
    setPopup({
      visible: true,
      x: rect.right + window.scrollX,
      y: rect.top + window.scrollY,
      text: selectedStr,
      start,
      end,
    });
  };
  // labelid- id метки которые у нас прописаны выше
  const handleSelectLabelFromPopup = (labelId) => { // Функция срабатывает когда в меню мы кликаем по метке 
    if (popup.start == null || popup.end == null) return;// Проверка если нету начала или конца метки каким то образом то ничего не возвращать

    const labelObj = labels.find((l) => l.id === labelId);// Объект по id , ищет в массиве нужную метку

    const newAnnotation = { // Сборка новой анатации нужен этот объект для AnnotatedText и эскпорта
      id: Date.now(),
      text: popup.text,
      start: popup.start,
      end: popup.end,
      labels: [labelId],
      color: labelObj?.color,
    };

    addAnnotation(newAnnotation);//Добавление анотации в массив 
    setPopup((p) => ({ ...p, visible: false }));// оставляем прошлые поля 
    window.getSelection()?.removeAllRanges(); // Снимаем выделение
  };

  const exportJSONL = () => { // функция экспорта
    if (!text || !annotations.length) return;
    exportAnnotationsToJSONL(text, annotations);// Экспорт идет у нас поля Text и анотаций
  };

  return (
    <div className="annotator" style={{ position: "relative" }}>
      <h2>Аннотация текста</h2>

      {/* Загрузка файла */}
      <input type="file" accept=".txt" onChange={handleFileUpload} />


      <button onClick={exportJSONL} disabled={!text || !annotations.length}>
        Экспорт JSONL
      </button>

      {/* Размечаемый текст */}
      <div
        id="text-content"
        style={{ whiteSpace: "pre-wrap", marginTop: "20px" }}
        onMouseUp={handleSelectText} // Теперь при отпускании мыши открываем попап
      >
        <AnnotatedText text={text} annotations={annotations} />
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

      {/* Всплывающее меню выбора метки рядом с выделенным текстом */}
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
