import { useState } from "react";
import {
  ChatBubble,
  BubbleStylePicker,
  registerBubbleStyle,
  listBubbleStyles,
} from "expressive-chat-bubbles";
import styles from "./App.module.css";
import { BubbleStudio } from "./BubbleStudio";

const BUILT_IN_IDS = [
  "chombe",
  "bubu",
  "sunny",
  "pox",
  "drama-queen",
  "mimi-shy",
  "glam-diva",
  "fro",
  "mario",
] as const;

const CHARACTER_NAMES: Record<(typeof BUILT_IN_IDS)[number], string> = {
  chombe: "Chombe",
  bubu: "Bubu",
  sunny: "Sunny",
  pox: "Pox",
  "drama-queen": "Drama Queen",
  "mimi-shy": "Mimi Shy",
  "glam-diva": "Glam Diva",
  fro: "Fro",
  mario: "Mario",
};

const SAMPLE_MESSAGES: Record<string, string> = {
  chombe: "oink hello!",
  bubu: "Hello there!",
  sunny: "good morning!",
  pox: "hey you...",
  "drama-queen": "I'm so done!",
  "mimi-shy": "Aww, thank you!",
  "glam-diva": "Obviously, darling!",
  fro: "Ribbit hello!",
  mario: "Let's-a go!",
};

export function App() {
  const [selected, setSelected] = useState("chombe");
  const [registered, setRegistered] = useState(false);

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
      decorations: [],
    });
    setRegistered(true);
    setSelected("meadow");
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.brand}>expressive-chat-bubbles</h1>
        <p className={styles.tagline}>
          Character-driven message bubbles for React — Chombe, Bubu, Sunny, Pox, Drama
          Queen, Mimi Shy, Glam Diva, Fro, and Mario — each with its own silhouette,
          palette, and decorations.
        </p>
        <div className={styles.heroBubbles}>
          <div className={`${styles.heroRow} ${styles.heroRowBack}`}>
            <ChatBubble className={styles.heroBubble} variant="drama-queen">
              I&apos;m so done!
            </ChatBubble>
            <ChatBubble className={styles.heroBubble} variant="glam-diva">
              Obviously, darling!
            </ChatBubble>
            <ChatBubble className={styles.heroBubble} variant="fro">
              Ribbit hello!
            </ChatBubble>
            <ChatBubble className={styles.heroBubble} variant="mario">
              Let&apos;s-a go!
            </ChatBubble>
          </div>
          <div className={`${styles.heroRow} ${styles.heroRowFront}`}>
            <div className={`${styles.heroBubble} ${styles.heroBig}`}>
              <ChatBubble variant="chombe">hello</ChatBubble>
            </div>
            <div className={`${styles.heroBubble} ${styles.heroBig}`}>
              <ChatBubble variant="bubu">Hello there!</ChatBubble>
            </div>
            <div className={`${styles.heroBubble} ${styles.heroBig}`}>
              <ChatBubble variant="sunny">hello</ChatBubble>
            </div>
            <div className={`${styles.heroBubble} ${styles.heroBig}`}>
              <ChatBubble variant="pox">hey...</ChatBubble>
            </div>
            <ChatBubble className={styles.heroBubble} variant="mimi-shy">
              Aww, thank you!
            </ChatBubble>
          </div>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Style gallery</h2>
        <p className={styles.sectionLead}>
          Nine built-in compositions. Same API — different shapes and artwork.
        </p>
        <div className={styles.gallery}>
          {BUILT_IN_IDS.map((id) => (
            <article key={id} className={styles.card}>
              <h3 className={styles.cardName}>{CHARACTER_NAMES[id]}</h3>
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
          <ChatBubble variant="drama-queen" side="incoming">
            I can&apos;t even believe this!
          </ChatBubble>
          <ChatBubble variant="drama-queen" side="outgoing">
            You&apos;ll hear about this later!
          </ChatBubble>
          <ChatBubble variant="mimi-shy" side="outgoing">
            Aww, you&apos;re the best.
          </ChatBubble>
          <ChatBubble variant="glam-diva" side="incoming">
            Obviously, darling.
          </ChatBubble>
          <ChatBubble variant="glam-diva" side="outgoing">
            The crown stays on.
          </ChatBubble>
          <ChatBubble variant="fro" side="incoming">
            Ribbit, nice to meet you!
          </ChatBubble>
          <ChatBubble variant="fro" side="outgoing">
            See you by the pond!
          </ChatBubble>
          <ChatBubble variant="mario" side="incoming">
            It&apos;s-a me, Mario!
          </ChatBubble>
          <ChatBubble variant="mario" side="outgoing">
            Let&apos;s-a go on an adventure!
          </ChatBubble>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Fluid sizing</h2>
        <p className={styles.sectionLead}>
          Message text drives the bubble width and height. Decorations stay anchored as
          content grows — short, medium, and wrapping long messages for every theme.
        </p>
        {BUILT_IN_IDS.map((id) => (
          <div key={id} style={{ marginBottom: 28 }}>
            <h3 className={styles.cardName}>{CHARACTER_NAMES[id]}</h3>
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
        <h2 className={styles.sectionTitle}>Bubble Studio</h2>
        <p className={styles.sectionLead}>
          Create your own expressive bubble. Upload character parts, drag them into place,
          customize the style, then save or export your design.
        </p>
        <BubbleStudio />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick start</h2>
        <pre className={styles.codeBlock}>{`npm install expressive-chat-bubbles

import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";

<ChatBubble variant="chombe">Hello!</ChatBubble>
<ChatBubble variant="bubu">This is so cute!</ChatBubble>
<ChatBubble variant="sunny">Good morning!</ChatBubble>
<ChatBubble variant="pox">Hey you!</ChatBubble>
<ChatBubble variant="drama-queen">I'm so done!</ChatBubble>
<ChatBubble variant="mimi-shy">Aww, thank you!</ChatBubble>
<ChatBubble variant="glam-diva">Obviously, darling!</ChatBubble>
<ChatBubble variant="fro">Ribbit hello!</ChatBubble>
<ChatBubble variant="mario">Let's-a go!</ChatBubble>`}</pre>
      </section>

      <footer className={styles.footer}>
        Presentation library only — drop into any React chat UI you already have.
      </footer>
    </div>
  );
}
