import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, afterEach, vi } from "vitest";
import AnnotationPopup from "./AnnotationPopup";

afterEach(() => {
  cleanup();
});

describe("AnnotationPopup", () => {
  const labels = [
    { id: "person", name: "Персона", color: "#ffeb3b" },
    { id: "org", name: "Организация", color: "#a5d6a7" },
    { id: "date", name: "Дата", color: "#90caf9" },
  ];

  it("рендерит поиск и список меток", () => {
    render(
      <AnnotationPopup
        x={100}
        y={200}
        labels={labels}
        onSelect={() => {}}
        onClose={() => {}}
      />
    );

    expect(screen.getByPlaceholderText(/Поиск метки/i)).toBeInTheDocument();
    expect(screen.getByText("Персона")).toBeInTheDocument();
    expect(screen.getByText("Организация")).toBeInTheDocument();
    expect(screen.getByText("Дата")).toBeInTheDocument();
  });

  it("фильтрует метки по запросу", () => {
    render(
      <AnnotationPopup
        x={100}
        y={200}
        labels={labels}
        onSelect={() => {}}
        onClose={() => {}}
      />
    );

    const input = screen.getByPlaceholderText(/Поиск метки/i);

    fireEvent.change(input, { target: { value: "пер" } });

    expect(screen.getByText("Персона")).toBeInTheDocument();
    expect(screen.queryByText("Организация")).toBeNull();
    expect(screen.queryByText("Дата")).toBeNull();
  });

  it("вызывает onSelect при клике по метке", () => {
    const onSelect = vi.fn();

    render(
      <AnnotationPopup
        x={100}
        y={200}
        labels={labels}
        onSelect={onSelect}
        onClose={() => {}}
      />
    );

    const item = screen.getByText("Персона");
    fireEvent.click(item);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("person");
  });

  it("вызывает onClose при клике по кнопке Закрыть", () => {
    const onClose = vi.fn();

    render(
      <AnnotationPopup
        x={100}
        y={200}
        labels={labels}
        onSelect={() => {}}
        onClose={onClose}
      />
    );

    const button = screen.getByText("Закрыть");
    fireEvent.click(button);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
