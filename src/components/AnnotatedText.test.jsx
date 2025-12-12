import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, afterEach } from "vitest";
import AnnotatedText from "./AnnotatedText";

afterEach(() => {
  cleanup();
});

describe("AnnotatedText", () => {
  it("рендерит весь текст без аннотаций", () => {
    const text = "Простой текст без разметки";
    render(<AnnotatedText text={text} annotations={[]} />);

    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("подсвечивает один фрагмент текста", () => {
    const text = "Иван работает в Google";
    const annotations = [
      {
        id: 1,
        text: "Иван",
        start: 0,
        end: 4,
        labels: ["person"],
        color: "#ffeb3b",
      },
    ];

    render(<AnnotatedText text={text} annotations={annotations} />);

    const marked = screen.getByText("Иван");
    expect(marked.tagName.toLowerCase()).toBe("mark");
    expect(marked).toHaveStyle({ backgroundColor: "#ffeb3b" });
    expect(marked).toHaveAttribute("title", "person");
  });

  it("подсвечивает несколько фрагментов текста подряд", () => {
    const text = "Иван работает в Google в Москве";
    const annotations = [
      {
        id: 1,
        text: "Иван",
        start: 0,
        end: 4,
        labels: ["person"],
        color: "#ffeb3b",
      },
      {
        id: 2,
        text: "Google",
        start: 15,
        end: 21,
        labels: ["org"],
        color: "#a5d6a7",
      },
    ];

    render(<AnnotatedText text={text} annotations={annotations} />);

    const first = screen.getByText("Иван");
    const second = screen.getByText((content) => content.includes("Googl"));
    // или: const second = screen.getByText(/Googl/);

    expect(first.tagName.toLowerCase()).toBe("mark");
    expect(second.tagName.toLowerCase()).toBe("mark");
  });
});
