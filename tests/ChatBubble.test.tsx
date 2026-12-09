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

  it.each(BUILT_IN_STYLE_IDS)("wraps long messages for %s", (id) => {
    render(
      <ChatBubble variant={id}>
        A much longer message that should still render as real React text content inside the
        bubble surface without covering the character.
      </ChatBubble>,
    );
    expect(screen.getByText(/without covering the character/)).toBeInTheDocument();
  });

  // Gradients, rims and glows for these characters live in their shape CSS
  // modules (src/styles/shapes/*.module.css); the themes only set the base
  // surface, plus a gradient/border where a character still needs one.
  it.each(["drama-queen", "mimi-shy", "glam-diva", "fro", "mario"])(
    "passes the theme surface through to CSS variables for %s",
    (id) => {
      const style = getBubbleStyle(id)!;
      expect(style.bubble.background).toBeTruthy();
      expect(style.bubble.color).toBeTruthy();

      const { container } = render(<ChatBubble variant={id}>Styled</ChatBubble>);
      const root = container.firstElementChild as HTMLElement;
      expect(root.dataset.ecbShape).toBe(id);
      expect(root.style.getPropertyValue("--ecb-bg")).toBe(style.bubble.background);
      if (style.bubble.backgroundImage) {
        expect(root.style.getPropertyValue("--ecb-bg-image")).toBe(style.bubble.backgroundImage);
      }
      if (style.bubble.borderWidth != null) {
        expect(root.style.getPropertyValue("--ecb-border-width")).toBe(
          String(style.bubble.borderWidth),
        );
      }
    },
  );

  it("keeps Mimi Shy's gradient and Fro's soft border", () => {
    expect(getBubbleStyle("mimi-shy")!.bubble.backgroundImage).toContain("gradient");
    expect(getBubbleStyle("mimi-shy")!.bubble.borderWidth).toBe("3px");
    expect(getBubbleStyle("fro")!.bubble.borderWidth).toBe("2px");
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

  it.each(["drama-queen", "mimi-shy", "glam-diva", "fro", "mario"])(
    "mirrors %s composition without flipping the character",
    (id) => {
      const { container, rerender } = render(
        <ChatBubble variant={id} side="incoming">
          In
        </ChatBubble>,
      );
      const incomingImage = container.querySelector("img");
      expect(incomingImage?.getAttribute("style") ?? "").not.toContain("scaleX(-1)");

      rerender(
        <ChatBubble variant={id} side="outgoing">
          Out
        </ChatBubble>,
      );
      const outgoingImage = container.querySelector("img");
      expect(outgoingImage?.getAttribute("style") ?? "").not.toContain("scaleX(-1)");
    },
  );

  it("still flips existing artwork for outgoing messages by default", () => {
    const { container } = render(
      <ChatBubble variant="bubu" side="outgoing">
        Out
      </ChatBubble>,
    );
    const image = container.querySelector("img");
    expect(image?.getAttribute("style") ?? "").toContain("scaleX(-1)");
  });

  it("keeps Mario's hands on their intended sides when outgoing", () => {
    const { container } = render(
      <ChatBubble variant="mario" side="outgoing">
        Out
      </ChatBubble>,
    );
    const left = container.querySelector<HTMLElement>(".ecb-mario-hand-left");
    const right = container.querySelector<HTMLElement>(".ecb-mario-hand-right");
    expect(left?.style.left).not.toBe("");
    expect(left?.style.right).toBe("");
    expect(right?.style.right).not.toBe("");
    expect(right?.style.left).toBe("");
    expect(left?.style.transform).toContain("rotate(-4deg)");
    expect(right?.style.transform).toContain("rotate(4deg)");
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

  it("shows all nine characters and selects the new styles", () => {
    const onChange = vi.fn();
    render(<BubbleStylePicker value="mimi-shy" onChange={onChange} />);
    for (const name of [
      "Chombe",
      "Bubu",
      "Sunny",
      "Pox",
      "Drama Queen",
      "Mimi Shy",
      "Glam Diva",
      "Fro",
      "Mario",
    ]) {
      expect(screen.getByRole("radio", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("radio", { name: "Mimi Shy" })).toBeChecked();
    screen.getByRole("radio", { name: "Drama Queen" }).click();
    expect(onChange).toHaveBeenCalledWith("drama-queen");
    screen.getByRole("radio", { name: "Glam Diva" }).click();
    expect(onChange).toHaveBeenCalledWith("glam-diva");
    screen.getByRole("radio", { name: "Fro" }).click();
    expect(onChange).toHaveBeenCalledWith("fro");
    screen.getByRole("radio", { name: "Mario" }).click();
    expect(onChange).toHaveBeenCalledWith("mario");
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
