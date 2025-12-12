import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import TextAnnotator from "./TextAnnotator";
import { exportAnnotationsToJSONL } from "../utils/exportAnnotations";

vi.mock("../utils/exportAnnotations", () => ({
  exportAnnotationsToJSONL: vi.fn(),
}));

describe("TextAnnotator", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("рендерит заголовок, input файла и задизейбленную кнопку экспорта", () => {
    render(<TextAnnotator />);

    expect(screen.getByText("Аннотация текста")).toBeInTheDocument();

    const [fileInput] = screen.getAllByLabelText("file-input");
    expect(fileInput).toBeInTheDocument();

    const [exportBtn] = screen.getAllByRole("button", { name: /экспорт jsonl/i });
    expect(exportBtn).toBeDisabled();
  });

  it("обрабатывает change у input файла (handleFileUpload вызывается без краша)", () => {
    render(<TextAnnotator />);

    const [fileInput] = screen.getAllByLabelText("file-input");
    const file = new File(["Текст из файла"], "test.txt", {
      type: "text/plain",
    });

    // просто проверяем, что событие не ломает компонент
    fireEvent.change(fileInput, { target: { files: [file] } });

    // кнопка экспорта по‑прежнему задизейблена, т.к. аннотаций нет
    const [exportBtn] = screen.getAllByRole("button", { name: /экспорт jsonl/i });
    expect(exportBtn).toBeDisabled();
  });

  it("не вызывает exportAnnotationsToJSONL, если нет текста и аннотаций", () => {
    render(<TextAnnotator />);

    const [exportBtn] = screen.getAllByRole("button", { name: /экспорт jsonl/i });
    expect(exportBtn).toBeDisabled();

    fireEvent.click(exportBtn);
    expect(exportAnnotationsToJSONL).not.toHaveBeenCalled();
  });

  it("обрабатывает onMouseUp без выделенного текста (popup не показывается)", () => {
    const getSelectionSpy = vi
      .spyOn(window, "getSelection")
      .mockReturnValue({
        toString: () => "",
      });

    render(<TextAnnotator />);

    const [textContainer] = screen.getAllByTestId("text-content");
    fireEvent.mouseUp(textContainer);

    expect(
      screen.queryByRole("dialog") || screen.queryByText("Выберите метку")
    ).toBeNull();

    getSelectionSpy.mockRestore();
  });
});
