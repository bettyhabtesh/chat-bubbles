import { useMemo, useState } from "react";
import {
  ChatBubble,
  BubbleStylePicker,
  registerBubbleStyle,
  listBubbleStyles,
  type BubbleDecoration,
} from "expressive-chat-bubbles";
import styles from "./App.module.css";
import chickFace from "../src/assets/chick-face.png";
import foxNose from "../src/assets/fox-nose.png";

const SAMPLE_MESSAGES: Record<string, string> = {
  chombe: "oink hello!",
  bubu: "Hello there!",
  sunny: "good morning!",
  pox: "hey you...",
};

export function App() {
  const [selected, setSelected] = useState("chombe");
  const [message, setMessage] = useState("Custom bubble playground");
  const [background, setBackground] = useState("#fff0c2");
  const [textColor, setTextColor] = useState("#352817");
  const [borderRadius, setBorderRadius] = useState("24px");
  const [side, setSide] = useState<"incoming" | "outgoing">("incoming");
  const [decoX, setDecoX] = useState(8);
  const [decoY, setDecoY] = useState(-18);
  const [decoWidth, setDecoWidth] = useState(56);
  const [copied, setCopied] = useState(false);
  const [registered, setRegistered] = useState(false);

  const customDecorations: BubbleDecoration[] = useMemo(
    () => [
      {
        src: chickFace,
        alt: "",
        anchor: "top-right" as const,
        x: decoX,
        y: decoY,
        width: decoWidth,
        zIndex: 4,
      },
      {
        src: foxNose,
        alt: "",
        anchor: "bottom-left" as const,
        x: 4,
        y: -6,
        width: 18,
        zIndex: 3,
      },
    ],
    [decoX, decoY, decoWidth],
  );

  const exampleCode = `<ChatBubble
  background="${background}"
  textColor="${textColor}"
  borderRadius="${borderRadius}"
  side="${side}"
  decorations={[
    { src: "/chick-face.png", anchor: "top-right", x: ${decoX}, y: ${decoY}, width: ${decoWidth} },
    { src: "/fox-nose.png", anchor: "bottom-left", x: 4, y: -6, width: 18 }
  ]}
>
  ${message}
</ChatBubble>`;

  const copyExample = async () => {
    await navigator.clipboard.writeText(exampleCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const registerCustom = () => {
    registerBubbleStyle({
      id: "meadow",
      name: "Meadow",
      shape: "default",
      animated: true,
      bubble: {
        background: "linear-gradient(135deg, #dff5c8, #b7e4a4)",
        color: "#24331f",
        borderRadius: "22px 10px 22px 10px",
        padding: "14px 18px",
        maxWidth: 260,
      },
      decorations: [
        {
          src: chickFace,
          alt: "",
          anchor: "top-left",
          x: -8,
          y: -28,
          width: 64,
          zIndex: 4,
        },
      ],
    });
    setRegistered(true);
    setSelected("meadow");
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.brand}>expressive-chat-bubbles</h1>
        <p className={styles.tagline}>
          Character-driven message bubbles for React — Chombe, Bubu, Sunny, and Pox —
          each with its own silhouette, palette, and decorations.
        </p>
        <div className={styles.heroBubbles}>
          <ChatBubble variant="chombe">hello</ChatBubble>
          <ChatBubble variant="bubu">Hello there!</ChatBubble>
          <ChatBubble variant="sunny">hello</ChatBubble>
          <ChatBubble variant="pox">hey...</ChatBubble>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Style gallery</h2>
        <p className={styles.sectionLead}>
          Four built-in compositions. Same API — different shapes and artwork.
        </p>
        <div className={styles.gallery}>
          {(["chombe", "bubu", "sunny", "pox"] as const).map((id) => (
            <article key={id} className={styles.card}>
              <h3 className={styles.cardName}>{id[0]!.toUpperCase() + id.slice(1)}</h3>
              <div className={styles.previewStage}>
                <ChatBubble variant={id}>{SAMPLE_MESSAGES[id]}</ChatBubble>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Incoming & outgoing</h2>
        <p className={styles.sectionLead}>
          The <code>side</code> prop mirrors composition for left or right alignment.
        </p>
        <div className={styles.conversation}>
          <ChatBubble variant="bubu" side="incoming">
            Are you free later?
          </ChatBubble>
          <ChatBubble variant="pox" side="outgoing">
            Always. What&apos;s the plan?
          </ChatBubble>
          <ChatBubble variant="sunny" side="incoming">
            Picnic in the park!
          </ChatBubble>
          <ChatBubble variant="chombe" side="outgoing">
            Bring snacks. Lots of snacks.
          </ChatBubble>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Fluid sizing</h2>
        <p className={styles.sectionLead}>
          Message text drives the bubble width and height. Decorations stay anchored as
          content grows — short, medium, and wrapping long messages for every theme.
        </p>
        {(["chombe", "bubu", "sunny", "pox"] as const).map((id) => (
          <div key={id} style={{ marginBottom: 28 }}>
            <h3 className={styles.cardName}>{id[0]!.toUpperCase() + id.slice(1)}</h3>
            <div className={styles.conversation}>
              <ChatBubble variant={id}>Hi!</ChatBubble>
              <ChatBubble variant={id}>Okay</ChatBubble>
              <ChatBubble variant={id}>Hello there!</ChatBubble>
              <ChatBubble variant={id}>
                This is a longer message that should wrap naturally when the container
                becomes narrow.
              </ChatBubble>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Style picker</h2>
        <p className={styles.sectionLead}>
          Optional <code>BubbleStylePicker</code> for settings UIs. Includes registered customs.
        </p>
        <BubbleStylePicker value={selected} onChange={setSelected} />
        <div style={{ marginTop: 18 }}>
          <ChatBubble variant={selected} key={selected}>
            Selected:{" "}
            {listBubbleStyles().find((s: { id: string; name: string }) => s.id === selected)
              ?.name ?? selected}
          </ChatBubble>
        </div>
        <div className={styles.copyRow} style={{ marginTop: 14 }}>
          <button type="button" className={styles.button} onClick={registerCustom}>
            {registered ? "Meadow registered" : "Register custom “Meadow” style"}
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Custom bubble playground</h2>
        <p className={styles.sectionLead}>
          Colors, shape radius, side, and multiple decorations — no built-in theme required.
        </p>
        <div className={styles.playground}>
          <div className={styles.controls}>
            <div className={styles.field}>
              <label htmlFor="msg">Message</label>
              <textarea
                id="msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="bg">Background</label>
                <input
                  id="bg"
                  type="color"
                  value={background.startsWith("#") && background.length === 7 ? background : "#fff0c2"}
                  onChange={(e) => setBackground(e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="fg">Text color</label>
                <input
                  id="fg"
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                />
              </div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="radius">Border radius</label>
                <input
                  id="radius"
                  value={borderRadius}
                  onChange={(e) => setBorderRadius(e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="side">Side</label>
                <select
                  id="side"
                  value={side}
                  onChange={(e) => setSide(e.target.value as "incoming" | "outgoing")}
                >
                  <option value="incoming">incoming</option>
                  <option value="outgoing">outgoing</option>
                </select>
              </div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="dx">Decoration X</label>
                <input
                  id="dx"
                  type="number"
                  value={decoX}
                  onChange={(e) => setDecoX(Number(e.target.value))}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="dy">Decoration Y</label>
                <input
                  id="dy"
                  type="number"
                  value={decoY}
                  onChange={(e) => setDecoY(Number(e.target.value))}
                />
              </div>
            </div>
            <div className={styles.field}>
              <label htmlFor="dw">Primary decoration width</label>
              <input
                id="dw"
                type="number"
                value={decoWidth}
                onChange={(e) => setDecoWidth(Number(e.target.value))}
              />
            </div>
            <div className={styles.copyRow}>
              <button type="button" className={styles.button} onClick={copyExample}>
                {copied ? "Copied!" : "Copy React example"}
              </button>
            </div>
            <pre className={styles.codeBlock}>{exampleCode}</pre>
          </div>
          <div className={styles.previewPane}>
            <ChatBubble
              background={background}
              textColor={textColor}
              borderRadius={borderRadius}
              side={side}
              decorations={customDecorations}
              maxWidth={280}
              padding="18px 22px"
            >
              {message || <em>Type a message…</em>}
            </ChatBubble>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick start</h2>
        <pre className={styles.codeBlock}>{`npm install expressive-chat-bubbles

import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";

<ChatBubble variant="chombe">Hello!</ChatBubble>
<ChatBubble variant="bubu">This is so cute!</ChatBubble>
<ChatBubble variant="sunny">Good morning!</ChatBubble>
<ChatBubble variant="pox">Hey you!</ChatBubble>`}</pre>
      </section>

      <footer className={styles.footer}>
        Presentation library only — drop into any React chat UI you already have.
      </footer>
    </div>
  );
}
