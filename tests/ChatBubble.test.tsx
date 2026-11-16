import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ChatBubble,
  BubbleStylePicker,
  registerBubbleStyle,
  getBubbleStyle,
  listBubbleStyles,
  resetBubbleStyles,
  BUILT_IN_STYLE_IDS,
} from "../src/index";

beforeEach(() => {
  resetBubbleStyles();
});

describe("ChatBubble built-in variants", () => {
  it.each(BUILT_IN_STYLE_IDS)("renders %s with distinctive shape and decorations", (id) => {
    const { container } = render(<ChatBubble variant={id}>Hello</ChatBubble>);
    const root = container.querySelector(`[data-ecb-variant="${id}"]`);
    expect(root).toBeTruthy();
    expect(root).toHaveAttribute("data-ecb-shape", id);
    expect(screen.getByText("Hello")).toBeInTheDocument();

    const style = getBubbleStyle(id)!;
    const images = container.querySelectorAll("img");
    expect(images.length).toBe(style.decorations.length);
  });

  it("supports long and short messages", () => {
    const { rerender } = render(<ChatBubble variant="pox">Hi</ChatBubble>);
    expect(screen.getByText("Hi")).toBeInTheDocument();
    rerender(
      <ChatBubble variant="pox">
        A much longer message that should still render as real React text content inside the
        bubble surface.
      </ChatBubble>,
    );
    expect(screen.getByText(/much longer message/)).toBeInTheDocument();
  });

  it("renders custom React children", () => {
    render(
      <ChatBubble variant="sunny">
        Hello <strong>friend</strong>
      </ChatBubble>,
    );
    expect(screen.getByText("friend").tagName).toBe("STRONG");
  });
});

describe("side presentation", () => {
  it("sets incoming and outgoing data attributes", () => {
    const { container, rerender } = render(
      <ChatBubble variant="bubu" side="incoming">
        In
      </ChatBubble>,
    );
    expect(container.querySelector("[data-ecb-side='incoming']")).toBeTruthy();
    rerender(
      <ChatBubble variant="bubu" side="outgoing">
        Out
      </ChatBubble>,
    );
    expect(container.querySelector("[data-ecb-side='outgoing']")).toBeTruthy();
  });
});

describe("customization", () => {
  it("applies custom colors and backgrounds via CSS variables", () => {
    const { container } = render(
      <ChatBubble background="#112233" textColor="#abcdef">
        Custom
      </ChatBubble>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--ecb-bg")).toBe("#112233");
    expect(root.style.getPropertyValue("--ecb-color")).toBe("#abcdef");
  });

  it("supports arbitrary decorations", () => {
    const decorations = Array.from({ length: 5 }, (_, i) => ({
      src: `https://example.com/d${i}.png`,
      alt: `d${i}`,
      left: i * 4,
      top: i * 2,
      width: 20,
    }));
    const { container } = render(
      <ChatBubble decorations={decorations} replaceDecorations>
        Many
      </ChatBubble>,
    );
    expect(container.querySelectorAll("img")).toHaveLength(5);
  });

  it("merges decorations onto a variant by default", () => {
    const style = getBubbleStyle("chombe")!;
    const { container } = render(
      <ChatBubble
        variant="chombe"
        decorations={[{ src: "https://example.com/extra.png", alt: "extra", width: 10 }]}
      >
        Merge
      </ChatBubble>,
    );
    expect(container.querySelectorAll("img")).toHaveLength(style.decorations.length + 1);
  });
});

describe("style registration", () => {
  it("registers and lists custom styles", () => {
    registerBubbleStyle({
      id: "forest",
      name: "Forest",
      bubble: { background: "#234", color: "#fff" },
      decorations: [],
    });
    expect(listBubbleStyles().some((s) => s.id === "forest")).toBe(true);
    const { container } = render(<ChatBubble variant="forest">Tree</ChatBubble>);
    expect(container.querySelector('[data-ecb-variant="forest"]')).toBeTruthy();
  });
});

describe("BubbleStylePicker", () => {
  it("renders built-in style names and handles selection", () => {
    const onChange = vi.fn();
    render(<BubbleStylePicker value="chombe" onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Chombe" })).toBeChecked();
    screen.getByRole("radio", { name: "Pox" }).click();
    expect(onChange).toHaveBeenCalledWith("pox");
  });
});

describe("reduced motion", () => {
  it("still renders when animated is enabled", () => {
    const { container } = render(
      <ChatBubble variant="sunny" animated>
        Motion
      </ChatBubble>,
    );
    expect(container.querySelector("[data-ecb-variant='sunny']")).toBeTruthy();
  });
});
