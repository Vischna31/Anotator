export const exportJsonl = (text, annotations) => {
    const lines = [];
    lines.push(JSON.stringify({ text }));
    lines.push(
      JSON.stringify({
        annotations: annotations.map(a => ({
          text: a.text,
          start: a.start,
          end: a.end,
          labels: a.labels
        }))
      })
    );
  
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement("a");
    link.href = url;
    link.download = "annotations.jsonl";
    link.click();
  
    URL.revokeObjectURL(url);
  };