// utils/exportAnnotations.js

let globalId = 1; // простой счётчик, если нужен id

export function buildJSONLObject(text, annotations, comments = []) {
  const label = annotations.map((a) => [
    a.start,
    a.end,
    a.labels[0], // берём первый id метки: "org", "cost", ...
  ]);

  return {
    id: globalId++, // или передавай id снаружи
    text,
    label,
    Comments: comments,
  };
}

export function exportAnnotationsToJSONL(text, annotations) {
  const obj = buildJSONLObject(text, annotations);

  const jsonlLine = JSON.stringify(obj);

  const blob = new Blob([jsonlLine + "\n"], {
    type: "application/jsonl",
  });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "annotations.jsonl";
  a.click();

  URL.revokeObjectURL(url);
}
