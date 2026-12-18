import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ChatBubble,
  BubbleThemeProvider,
  registerBubbleStyle,
  hasBubbleStyle,
  type BubbleSide,
} from "expressive-chat-bubbles";
import styles from "./App.module.css";
import { BubbleStudio } from "./BubbleStudio";
import { applySeo, FAQ_ITEMS, NPM_URL, REPO_URL } from "./seo";

type Character = {
  id: string;
  name: string;
  trait: string;
  blurb: string;
  sample: string;
  tint: string;
  accent: string;
};

const CHARACTERS: Character[] = [
  { id: "chombe", name: "Chombe", trait: "Playful", blurb: "A round pink pig with a curly tail.", sample: "oink hello!", tint: "#ffe9ef", accent: "#f06f92" },
  { id: "bubu", name: "Bubu", trait: "Curious", blurb: "A bunny-eared friend peeking over the edge.", sample: "Hello there!", tint: "#e7f0e9", accent: "#3e5146" },
  { id: "sunny", name: "Sunny", trait: "Cheerful", blurb: "A sunny chick perched on a cloud.", sample: "good morning!", tint: "#e4f0ff", accent: "#f0b800" },
  { id: "pox", name: "Pox", trait: "Mischievous", blurb: "A little devil with horns and a tail.", sample: "hey you...", tint: "#fde9df", accent: "#ed521e" },
  { id: "drama-queen", name: "Drama Queen", trait: "Dramatic", blurb: "Big feelings, glossy finish.", sample: "I'm so done!", tint: "#ffe6ea", accent: "#ef2d56" },
  { id: "mimi-shy", name: "Mimi Shy", trait: "Bashful", blurb: "A bashful kitten hugging the bubble.", sample: "Aww, thank you!", tint: "#f2eafb", accent: "#9b6fd0" },
  { id: "glam-diva", name: "Glam Diva", trait: "Fabulous", blurb: "Velvet, sparkles and a serif flourish.", sample: "Obviously, darling!", tint: "#f7e9f2", accent: "#7a1f63" },
  { id: "fro", name: "Fro", trait: "Chill", blurb: "A calm pond friend with a cosy bubble.", sample: "Ribbit hello!", tint: "#dff0da", accent: "#5f9a52" },
  { id: "mario", name: "Mario", trait: "Adventurous", blurb: "Arms out, ready for an adventure.", sample: "Let's-a go!", tint: "#dcebf8", accent: "#d2543c" },
];

const NAV = [
  { id: "characters", label: "Characters" },
  { id: "playground", label: "Playground" },
  { id: "studio", label: "Studio" },
  { id: "get-started", label: "Get started" },
  { id: "faq", label: "FAQ" },
];

const LENGTHS = {
  short: "Hi!",
  medium: "Are you free later today?",
  long: "This is a longer message, so you can see how the bubble wraps and how the decorations stay anchored as it grows.",
} as const;

const INSTALL = "npm install expressive-chat-bubbles";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function useHashRoute(): "home" | "studio" {
  const read = () => (window.location.hash.startsWith("#/studio") ? "studio" : "home");
  const [route, setRoute] = useState<"home" | "studio">(read);
  useEffect(() => {
    const onHash = () => setRoute(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route;
}

function openStudio() {
  window.location.hash = "#/studio";
}

export function App() {
  const route = useHashRoute();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    applySeo(route);
  }, [route]);

  if (route === "studio") {
    return <BubbleStudio onExit={() => { window.location.hash = "#/"; }} />;
  }
  return <Landing />;
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [playChar, setPlayChar] = useState("chombe");

  // Highlight the nav link for the section in view.
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  const tryCharacter = (id: string) => {
    setPlayChar(id);
    scrollToId("playground");
  };

  return (
    <div className={styles.app}>
      <div className={styles.backdrop} aria-hidden="true">
        <span className={`${styles.blob} ${styles.blobCoral}`} />
        <span className={`${styles.blob} ${styles.blobSun}`} />
        <span className={`${styles.blob} ${styles.blobLilac}`} />
        <span className={`${styles.blob} ${styles.blobMint}`} />
        <span className={`${styles.blob} ${styles.blobPink}`} />
      </div>
      <header className={styles.nav}>
        <div className={styles.navInner}>
          <a href="#top" className={styles.logo} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <LogoMark />
            <span>Expressive Bubbles</span>
          </a>
          <nav className={`${styles.navLinks} ${menuOpen ? styles.navLinksOpen : ""}`} aria-label="Sections">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={`${styles.navLink} ${active === n.id ? styles.navLinkActive : ""}`}
                onClick={(e) => { e.preventDefault(); go(n.id); }}
              >
                {n.label}
              </a>
            ))}
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.navCta}`} onClick={() => { setMenuOpen(false); openStudio(); }}>
              Design a bubble
            </button>
          </nav>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <main id="top">
        <Hero onStart={() => go("get-started")} onStudio={openStudio} />
        <Features />

        <Section
          id="characters"
          eyebrow="The cast"
          title="Nine characters, one React component"
          lead="Every character has its own shape, colours, and artwork. Switch between expressive chat bubble themes with a single variant prop."
        >
          <div className={styles.charGrid}>
            {CHARACTERS.map((c, i) => (
              <CharacterCard key={c.id} character={c} index={i} onTry={() => tryCharacter(c.id)} />
            ))}
          </div>
        </Section>

        <Section
          id="playground"
          eyebrow="Playground"
          title="See it with your own words"
          lead="Pick a character, type a message and flip sides. Bubbles grow with the text and mirror for outgoing messages."
          tinted
        >
          <Playground character={playChar} onCharacter={setPlayChar} />
        </Section>

        <StudioTeaser onOpen={openStudio} />

        <Section
          id="get-started"
          eyebrow="Get started"
          title="Up and running in a minute"
          lead="A presentation-only library: drop it into any React chat UI you already have."
          tinted
        >
          <GetStarted />
        </Section>

        <Section
          id="faq"
          eyebrow="FAQ"
          title="Frequently asked questions"
          lead="Common questions about using Expressive Chat Bubbles in React projects."
        >
          <Faq />
        </Section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <span className={styles.logo}>
              <LogoMark />
              <span>Expressive Bubbles</span>
            </span>
            <p className={styles.footerTagline}>
              A customizable React chat bubble library for expressive, character-based messaging UI.
            </p>
          </div>
          <nav className={styles.footerLinks} aria-label="Project links">
            <a href={NPM_URL} target="_blank" rel="noopener noreferrer">npm</a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://github.com/bettyhabtesh/chat-bubbles/blob/main/README.md" target="_blank" rel="noopener noreferrer">Docs</a>
            <a href="https://github.com/bettyhabtesh/chat-bubbles/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>
          </nav>
          <span className={styles.footerNote}>© 2026 Betty Habtesh · Made for React 18+</span>
        </div>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------- Hero */

function Hero({ onStart, onStudio }: { onStart: () => void; onStudio: () => void }) {
  return (
    <section className={styles.hero} aria-label="Expressive Chat Bubbles React chat bubble library">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>React chat bubble library</p>
          <h1 className={styles.heroTitle}>
            Chat bubbles with <span className={styles.heroAccent}>personality</span>.
          </h1>
          <p className={styles.heroLead}>
            Expressive Chat Bubbles is a customizable React library for expressive, character-based
            chat bubbles. Build messaging UI with animated themes, TypeScript support, and one simple{" "}
            <code>&lt;ChatBubble /&gt;</code> component.
          </p>
          <div className={styles.heroActions}>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLg}`} onClick={onStart}>
              Get started <Icon name="arrow" />
            </button>
            <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.btnLg}`} onClick={onStudio}>
              Open Bubble Studio
            </button>
          </div>
          <CopyLine text={INSTALL} />
          <p className={styles.heroMeta}>
            Free and open source for React 18+.{" "}
            <a className={styles.inlineLink} href={NPM_URL} target="_blank" rel="noopener noreferrer">View on npm</a>
            {" · "}
            <a className={styles.inlineLink} href={REPO_URL} target="_blank" rel="noopener noreferrer">Star on GitHub</a>
          </p>
        </div>

        <div className={styles.heroChatScene} aria-label="Animated React chat bubble preview">
          <LiveChat />
        </div>
      </div>
    </section>
  );
}

const CHAT_SCRIPT: { variant: string; side: BubbleSide; text: string }[] = [
  { variant: "bubu", side: "incoming", text: "Are you free later?" },
  { variant: "pox", side: "outgoing", text: "Always. What's the plan?" },
  { variant: "sunny", side: "incoming", text: "Picnic in the park!" },
  { variant: "chombe", side: "outgoing", text: "Bring snacks. Lots of snacks." },
  { variant: "fro", side: "incoming", text: "I'll bring lemonade!" },
  { variant: "mario", side: "outgoing", text: "Let's-a go!" },
  { variant: "bubu", side: "incoming", text: "See you at noon?" },
  { variant: "pox", side: "outgoing", text: "Wouldn't miss it." },
];

const VISIBLE = 4;

type LiveMsg = { key: number; index: number; leaving?: boolean };

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** A looping conversation: someone types, the message lands, the oldest fades away. */
function LiveChat() {
  const reduced = usePrefersReducedMotion();
  const [msgs, setMsgs] = useState<LiveMsg[]>(() => [0, 1, 2].map((i) => ({ key: i, index: i })));
  const [typing, setTyping] = useState<number | null>(null);
  const keyRef = useRef(1000);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));
    let next = 3;

    void (async () => {
      await wait(1400);
      while (!cancelled) {
        const index = next % CHAT_SCRIPT.length;
        // The oldest message starts fading as the next person starts typing.
        setMsgs((m) => (m.length >= VISIBLE ? m.map((x, j) => (j === 0 ? { ...x, leaving: true } : x)) : m));
        setTyping(index);
        await wait(800);
        if (cancelled) return;
        setMsgs((m) => m.filter((x) => !x.leaving));
        await wait(1000);
        if (cancelled) return;
        setTyping(null);
        const key = keyRef.current++;
        setMsgs((m) => [...m, { key, index }]);
        next += 1;
        await wait(2200);
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reduced]);

  // Tall characters can push the stack past the top: fade the overflow away.
  const chatRef = useRef<HTMLDivElement>(null);
  const anyLeaving = msgs.some((x) => x.leaving);
  useEffect(() => {
    const el = chatRef.current;
    if (!el || anyLeaving) return;
    // Measure once the entering row has finished growing.
    const t = window.setTimeout(() => {
      const rows = Array.from(el.children) as HTMLElement[];
      const firstFitting = rows.findIndex((r) => r.offsetTop >= 0);
      if (firstFitting <= 0) return;
      setMsgs((m) => m.map((x, j) => (j < firstFitting ? { ...x, leaving: true } : x)));
    }, 500);
    return () => window.clearTimeout(t);
  }, [msgs, typing, anyLeaving]);

  // Faded messages leave the DOM once their fade-out has finished.
  useEffect(() => {
    if (!anyLeaving) return;
    const t = window.setTimeout(() => setMsgs((m) => m.filter((x) => !x.leaving)), 700);
    return () => window.clearTimeout(t);
  }, [anyLeaving]);

  const typingLine = typing === null ? null : CHAT_SCRIPT[typing];

  return (
    <div ref={chatRef} className={styles.heroChat} aria-label="Example conversation" aria-live="off">
      {msgs.map((m) => {
        const line = CHAT_SCRIPT[m.index]!;
        return (
          <div
            key={m.key}
            className={`${styles.liveMsg} ${line.side === "outgoing" ? styles.rowOut : styles.rowIn} ${m.leaving ? styles.liveMsgLeaving : ""}`}
          >
            <ChatBubble variant={line.variant} side={line.side}>{line.text}</ChatBubble>
          </div>
        );
      })}
      {typingLine && (
        <div key={`typing-${typing}`} className={`${styles.liveMsg} ${styles.liveMsgGrow} ${typingLine.side === "outgoing" ? styles.rowOut : styles.rowIn}`}>
          <div className={styles.typing} aria-label="Typing">
            <span /><span /><span />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Features */

function CharacterCard({ character: c, index, onTry }: { character: Character; index: number; onTry: () => void }) {
  const [copied, copy] = useCopy();
  const snippet = `<ChatBubble variant="${c.id}">${c.sample}</ChatBubble>`;
  return (
    <article className={styles.charCard} style={{ "--tint": c.tint, "--char": c.accent } as CSSProperties}>
      <div className={styles.charStage}>
        <span className={styles.charIndex}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.charTrait}>
          <span className={styles.charDot} />
          {c.trait}
        </span>
        <div className={styles.charBubble}>
          <ChatBubble variant={c.id}>{c.sample}</ChatBubble>
        </div>
      </div>
      <div className={styles.charBody}>
        <h3 className={styles.charName}>{c.name}</h3>
        <p className={styles.charBlurb}>{c.blurb}</p>
        <div className={styles.charFooter}>
          <button type="button" className={styles.chip} onClick={() => copy(snippet)} title="Copy code">
            <code>variant="{c.id}"</code>
            <Icon name={copied ? "check" : "copy"} />
          </button>
          <button type="button" className={styles.tryBtn} onClick={onTry}>
            Try it <Icon name="arrow" />
          </button>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------- Studio teaser */

const TEASER_ASSETS = ["chick-face", "pig-ear", "fox-left-ear", "bubu", "pig-tail", "fox-nose"].map(
  (n) => new URL(`../src/assets/${n}.png`, import.meta.url).href,
);

function StudioTeaser({ onOpen }: { onOpen: () => void }) {
  const points: { icon: IconName; title: string; text: string }[] = [
    { icon: "upload", title: "Bring your own artwork", text: "Upload heads, ears, tails or stickers as PNGs." },
    { icon: "layers", title: "Drag, resize and layer", text: "Position every part right on the bubble." },
    { icon: "code", title: "Export React code", text: "Copy a ready-to-paste component or save a design file." },
  ];
  return (
    <section id="studio" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.teaser}>
          <div className={styles.teaserCopy}>
            <span className={styles.eyebrow}>Bubble Studio</span>
            <h2 className={styles.sectionTitle}>Design a bubble that's all yours</h2>
            <p className={styles.sectionLead}>
              A full editor in your browser. Start from a built-in character or from scratch, upload your own assets,
              then save your designs or export React code for your custom chat UI.
            </p>
            <ul className={styles.teaserList}>
              {points.map((p) => (
                <li key={p.title}>
                  <span className={styles.teaserIcon}><Icon name={p.icon} /></span>
                  <div>
                    <p className={styles.teaserTitle}>{p.title}</p>
                    <p className={styles.teaserText}>{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLg}`} onClick={onOpen}>
              Open Bubble Studio <Icon name="arrow" />
            </button>
          </div>

          <button type="button" className={styles.mock} onClick={onOpen} aria-label="Open Bubble Studio">
            <div className={styles.mockBar}>
              <span className={styles.mockDots}><i /><i /><i /></span>
              <span className={styles.mockTitle}>Bubble Studio / Sunny morning</span>
              <span className={styles.mockSave}>Save</span>
            </div>
            <div className={styles.mockBody}>
              <div className={styles.mockSide}>
                <span className={styles.mockLabel}>Assets</span>
                <div className={styles.mockAssets}>
                  {TEASER_ASSETS.map((src) => (
                    <span key={src}><img src={src} alt="" /></span>
                  ))}
                </div>
                <span className={styles.mockLabel}>Layers</span>
                <span className={`${styles.mockLayer} ${styles.mockLayerActive}`} />
                <span className={styles.mockLayer} />
                <span className={styles.mockLayer} />
              </div>
              <div className={styles.mockCanvas}>
                <div className={styles.mockSelection}>
                  <ChatBubble variant="sunny" animated={false}>good morning!</ChatBubble>
                  <i className={styles.mockHandle} />
                </div>
                <span className={styles.mockCursor}><Icon name="cursor" /></span>
              </div>
              <div className={`${styles.mockSide} ${styles.mockRight}`}>
                <span className={styles.mockLabel}>Fill</span>
                <span className={styles.mockSwatch}><i style={{ background: "#ffce00" }} />#FFCE00</span>
                <span className={styles.mockLabel}>Corner radius</span>
                <span className={styles.mockSlider}><i /></span>
                <span className={styles.mockLabel}>Padding</span>
                <span className={styles.mockSlider}><i style={{ width: "40%" }} /></span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items: { icon: IconName; title: string; text: string; color: string }[] = [
    { icon: "sparkle", title: "9 characters", text: "Ready-made styles with real artwork.", color: "#ff5a36" },
    { icon: "mirror", title: "Incoming & outgoing", text: "The side prop mirrors the layout.", color: "#7c5cff" },
    { icon: "resize", title: "Fluid sizing", text: "Bubbles grow with your text.", color: "#1fa67a" },
    { icon: "brush", title: "Custom styles", text: "Register your own looks at runtime.", color: "#e8a200" },
  ];
  return (
    <div className={styles.features}>
      {items.map((f) => (
        <div key={f.title} className={styles.feature} style={{ "--feat": f.color } as CSSProperties}>
          <span className={styles.featureIcon}><Icon name={f.icon} /></span>
          <div>
            <p className={styles.featureTitle}>{f.title}</p>
            <p className={styles.featureText}>{f.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- Section */

function Section(props: {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  tinted?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={props.id} className={`${styles.section} ${props.tinted ? styles.sectionTinted : ""}`}>
      <div className={styles.container}>
        <header className={styles.sectionHead}>
          <span className={styles.eyebrow}>{props.eyebrow}</span>
          <h2 className={styles.sectionTitle}>{props.title}</h2>
          <p className={styles.sectionLead}>{props.lead}</p>
        </header>
        {props.children}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Playground */

function Playground({ character, onCharacter }: { character: string; onCharacter: (id: string) => void }) {
  const [message, setMessage] = useState<string>(LENGTHS.medium);
  const [side, setSide] = useState<BubbleSide>("incoming");
  const [dark, setDark] = useState(false);
  const [meadow, setMeadow] = useState(() => hasBubbleStyle("meadow"));
  const [pickerEnabled, setPickerEnabled] = useState(true);
  const [userVariant, setUserVariant] = useState("chombe");
  const [lastPicked, setLastPicked] = useState<string | null>(null);

  const options = useMemo(
    () => [...CHARACTERS.map((c) => ({ id: c.id, name: c.name })), ...(meadow ? [{ id: "meadow", name: "Meadow" }] : [])],
    [meadow],
  );

  const registerMeadow = () => {
    if (!hasBubbleStyle("meadow")) {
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
    }
    setMeadow(true);
    onCharacter("meadow");
  };

  const code = pickerEnabled
    ? `<BubbleThemeProvider
  defaultVariant="${userVariant}"
  onVariantChange={(theme) => saveUserTheme(theme)}
>
  <ChatBubble
    side="${side}"
    enableThemePicker
    onThemeChange={(theme) => console.log(theme)}
  >
    ${message || "…"}
  </ChatBubble>
</BubbleThemeProvider>`
    : `<ChatBubble variant="${character}"${side === "outgoing" ? ` side="outgoing"` : ""}>
  ${message || "…"}
</ChatBubble>`;

  const lengthKey = (Object.keys(LENGTHS) as (keyof typeof LENGTHS)[]).find((k) => LENGTHS[k] === message);

  return (
    <div className={styles.playground}>
      <div className={styles.controls}>
        <div className={styles.field}>
          <span className={styles.label}>Character</span>
          <div className={styles.chipGroup} role="radiogroup" aria-label="Character">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={character === o.id}
                className={`${styles.choice} ${character === o.id ? styles.choiceActive : ""}`}
                onClick={() => onCharacter(o.id)}
              >
                {o.name}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pg-message">Message</label>
          <textarea
            id="pg-message"
            className={styles.input}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Segmented
            label="Length"
            value={lengthKey ?? ""}
            options={[
              { value: "short", label: "Short" },
              { value: "medium", label: "Medium" },
              { value: "long", label: "Long" },
            ]}
            onChange={(v) => setMessage(LENGTHS[v as keyof typeof LENGTHS])}
          />
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <span className={styles.label}>Side</span>
            <Segmented
              label="Side"
              value={side}
              options={[
                { value: "incoming", label: "Incoming" },
                { value: "outgoing", label: "Outgoing" },
              ]}
              onChange={(v) => setSide(v as BubbleSide)}
            />
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Background</span>
            <Segmented
              label="Background"
              value={dark ? "dark" : "light"}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={(v) => setDark(v === "dark")}
            />
          </div>
        </div>

        <div className={styles.customNote}>
          <div>
            <p className={styles.customTitle}>User personalization</p>
            <p className={styles.customText}>
              Long-press a sent bubble to open the built-in theme picker.
            </p>
          </div>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSoft}`}
            onClick={() => setPickerEnabled((v) => !v)}
          >
            {pickerEnabled ? "Picker: on" : "Picker: off"}
          </button>
        </div>

        <div className={styles.customNote}>
          <div>
            <p className={styles.customTitle}>Bring your own style</p>
            <p className={styles.customText}>
              <code>registerBubbleStyle()</code> adds new looks at runtime.
            </p>
          </div>
          <button type="button" className={`${styles.btn} ${styles.btnSoft}`} onClick={registerMeadow} disabled={meadow && character === "meadow"}>
            {meadow ? "Use “Meadow”" : "Register “Meadow”"}
          </button>
        </div>
      </div>

      <div className={styles.previewCol}>
        <div className={`${styles.previewStage} ${dark ? styles.previewStageDark : ""}`}>
          <div className={styles.chatPreviewStack}>
            <div className={styles.rowIn}>
              <ChatBubble variant="bubu" side="incoming">
                {pickerEnabled ? "Long-press my reply to change my bubble style." : "Incoming messages keep their own style."}
              </ChatBubble>
            </div>
            <div className={styles.rowOut}>
              {pickerEnabled ? (
                <BubbleThemeProvider
                  defaultVariant={userVariant}
                  onVariantChange={(theme) => {
                    setUserVariant(theme);
                    setLastPicked(theme);
                  }}
                >
                  <ChatBubble
                    side={side === "outgoing" ? "outgoing" : "outgoing"}
                    enableThemePicker
                    pickerPreviewText="Hi!"
                    onThemeChange={(theme) => setLastPicked(theme)}
                    aria-label="Your message. Long press to choose a bubble style."
                  >
                    {message || " "}
                  </ChatBubble>
                </BubbleThemeProvider>
              ) : (
                <ChatBubble key={`${character}-${side}`} variant={character} side={side}>
                  {message || " "}
                </ChatBubble>
              )}
            </div>
            <p className={styles.pickerHint}>
              {pickerEnabled
                ? `Tip: long-press (or press Enter) on your message. Selected: ${lastPicked ?? userVariant}.`
                : "Enable the picker to let users personalize their own messages."}
            </p>
          </div>
        </div>
        <CodeBlock code={code} />
      </div>
    </div>
  );
}

function Segmented(props: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className={styles.segmented} role="radiogroup" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={props.value === o.value}
          className={`${styles.segment} ${props.value === o.value ? styles.segmentActive : ""}`}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- FAQ */

function Faq() {
  return (
    <div className={styles.faqList}>
      {FAQ_ITEMS.map((item) => (
        <details key={item.question} className={styles.faqItem}>
          <summary className={styles.faqQuestion}>
            <span>{item.question}</span>
            <span className={styles.faqIcon} aria-hidden="true"><Icon name="arrow" /></span>
          </summary>
          <div className={styles.faqAnswer}>
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

/* --------------------------------------------------------- Get started */

function GetStarted() {
  const steps = [
    { title: "Install the package", code: INSTALL },
    {
      title: "Import the component and styles",
      code: `import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";`,
    },
    {
      title: "Render a bubble",
      code: `<ChatBubble variant="chombe">Hello!</ChatBubble>
<ChatBubble variant="pox" side="outgoing">Hey you!</ChatBubble>`,
    },
  ];
  const api = [
    { name: "<ChatBubble />", text: "Renders a message. Choose a look with variant and alignment with side." },
    { name: "<BubbleStylePicker />", text: "A ready-made style picker for settings screens." },
    { name: "registerBubbleStyle()", text: "Add your own styles, then use them like any built-in." },
  ];
  return (
    <div className={styles.startGrid}>
      <ol className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s.title} className={styles.step}>
            <span className={styles.stepNum}>{i + 1}</span>
            <div className={styles.stepBody}>
              <p className={styles.stepTitle}>{s.title}</p>
              <CodeBlock code={s.code} />
            </div>
          </li>
        ))}
      </ol>
      <aside className={styles.apiCard}>
        <p className={styles.apiHeading}>What's inside</p>
        <ul className={styles.apiList}>
          {api.map((a) => (
            <li key={a.name}>
              <code className={styles.apiName}>{a.name}</code>
              <p className={styles.apiText}>{a.text}</p>
            </li>
          ))}
        </ul>
        <p className={styles.apiNote}>Works with React 18 and later. Fully typed with TypeScript.</p>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------- Helpers */

function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(t);
  }, [copied]);
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {});
  };
  return [copied, copy];
}

function CopyLine({ text }: { text: string }) {
  const [copied, copy] = useCopy();
  return (
    <button type="button" className={styles.copyLine} onClick={() => copy(text)} aria-label="Copy install command">
      <span className={styles.prompt}>$</span>
      <code>{text}</code>
      <span className={styles.copyIcon}><Icon name={copied ? "check" : "copy"} /></span>
    </button>
  );
}

function CodeBlock({ code }: { code: string }) {
  const [copied, copy] = useCopy();
  return (
    <div className={styles.code}>
      <pre>{code}</pre>
      <button type="button" className={styles.codeCopy} onClick={() => copy(code)} aria-label="Copy code">
        <Icon name={copied ? "check" : "copy"} />
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

function LogoMark() {
  return (
    <svg className={styles.logoMark} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 4h20a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H14l-6 5v-5H6a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="currentColor" />
      <circle cx="11.5" cy="14" r="2" fill="#fff" />
      <circle cx="20.5" cy="14" r="2" fill="#fff" />
      <path d="M13 18.5c1.6 1.4 4.4 1.4 6 0" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

type IconName = "menu" | "close" | "arrow" | "copy" | "check" | "send" | "sparkle" | "mirror" | "resize" | "brush" | "upload" | "layers" | "code" | "cursor";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2.5" />
        <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
      </>
    ),
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    send: <path d="M4 12l16-8-6 16-2.5-6.5z" />,
    sparkle: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
    mirror: <path d="M12 3v18M8 7l-4 5 4 5M16 7l4 5-4 5" />,
    resize: <path d="M4 9V4h5M20 15v5h-5M4 4l7 7M20 20l-7-7" />,
    brush: <path d="M14 4l6 6-8.5 8.5a3 3 0 0 1-2 .9H5v-4.4a3 3 0 0 1 .9-2.1z" />,
    upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />,
    layers: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
    code: <path d="M9 8l-5 4 5 4M15 8l5 4-5 4" />,
    cursor: <path d="M5 3l14 7-6 2-2 6z" fill="currentColor" />,
  };
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
