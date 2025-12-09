export function exportAnnotationsToJSONL(text, annotations) {
  const lines = [];

  lines.push(JSON.stringify({ text })); // первая строка — весь текст который у нас передается
  lines.push(
    JSON.stringify({
      annotations: annotations.map((a) => ({
        text: a.text,
        start: a.start,
        end: a.end,
        labels: a.labels,
      })),
    })
  );

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "annotations.jsonl";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
