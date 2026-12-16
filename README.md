# expressive-chat-bubbles 

<h3 align="center">Make every message a little more expressive.</h3>

<p align="center">
  A character-driven React chat bubble library that brings personality, creativity, and customization to your conversations.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/expressive-chat-bubbles">
    <img src="https://img.shields.io/npm/v/expressive-chat-bubbles?color=ec83a8&style=flat-square" alt="npm version" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/npm/l/expressive-chat-bubbles?color=b9a1df&style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/TypeScript-supported-3178C6?style=flat-square" alt="TypeScript" />
</p>

<p align="center">
  <a href="https://chat-bubbles-five.vercel.app/">Live Demo</a> ·
  <a href="https://chat-bubbles-five.vercel.app/#/studio">Bubble Studio</a> ·
  <a href="https://www.npmjs.com/package/expressive-chat-bubbles">npm</a>
</p>

---

## A little more personality in every conversation. 

Why should every chat application look the same?

Expressive Chat Bubbles is a React component library for creating playful, character-based chat messages.

Choose from nine built-in characters, let users personalize their messages, or design entirely new bubbles with your own images and decorations.

Whether you're building a messaging app, a social platform, or a community experience, give your conversations something different.


<p align="center">
  <img
    src="https://raw.githubusercontent.com/bettyhabtesh/expressive-chat-bubbles/main/docs/images/hero.png"
    alt="Expressive Chat Bubbles – character-based chat bubble showcase"
    width="100%"
  />
</p>

---

## ✨ Features

- 🎭 **9 built-in characters** – Ready-to-use expressive bubble styles.
- 💬 **React components** – Easy integration into existing applications.
-   **Interactive theme picker** – Let users switch bubble styles.
- 🎨 **Bubble Studio** – Visually create completely custom bubbles.
- 🖼️ **Custom image uploads** – Bring your own characters and assets.
- ↔️ **Incoming and outgoing messages** – Support for different message directions.
- 🧩 **Custom styles** – Register reusable bubble designs.
- 📐 **Asset positioning** – Customize image placement and appearance.
- 💻 **TypeScript support** – Type-friendly development experience.

---

## 🐾 Meet the characters

Nine characters, each with a personality of their own.

| Character | Variant | Personality |
|---|---|---|
| Chombe 🐷 | `chombe` | Playful pink pig |
| Bubu 🐰 | `bubu` | Curious bunny |
| Sunny 🐥 | `sunny` | Cheerful chick |
| Pox 🦊 | `pox` | Mischievous fox |
| Drama Queen 💅 | `drama-queen` | Dramatic and expressive |
| Mimi Shy 🐱 | `mimi-shy` | Bashful kitten |
| Glam Diva 💎 | `glam-diva` | Fabulous and glamorous |
| Fro 🐤 | `fro` | Calm and chill |
| Mario 🎮 | `mario` | Adventurous character |

---

## 🚀 Installation

Install the package using npm:

\`\`\`bash
npm install expressive-chat-bubbles
\`\`\`

Import the component and stylesheet:

\`\`\`tsx
import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";
\`\`\`

### Your first bubble

\`\`\`tsx
import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";

export default function App() {
  return (
    <div>
      <ChatBubble variant="chombe">
        Oink hello! 🐷
      </ChatBubble>

      <ChatBubble variant="sunny">
        Good morning! ☀️
      </ChatBubble>

      <ChatBubble variant="mimi-shy">
        Aww, thank you!
      </ChatBubble>
    </div>
  );
}
\`\`\`

That's it! Your first expressive messages are ready.

---

##   Let users personalize their messages

Give users the freedom to choose how their conversations look.

With the built-in theme picker, users can long-press a message and explore different character styles.

<p align="center">
  <img
    src="https://cdn.jsdelivr.net/gh/bettyhabtesh/expressive-chat-bubbles@main/docs/images/theme-picker.png"
    alt="Interactive character-based chat bubble theme picker"
    width="100%"
  />
</p>


Instead of being stuck with one design, users can choose the character that matches their personality.

**Theme personalization includes:**

- Long-press interaction.
- Multiple character styles.
- Visual style selection.
- Selection callbacks.
- Keyboard-accessible interaction.

---

## 🎨 Meet Bubble Studio

### From ready-made characters to your own creations.

What if you want something completely different?

Bubble Studio lets you experiment with your own character assets and build custom chat bubble designs visually.

<p align="center">
  <img
    src="https://cdn.jsdelivr.net/gh/bettyhabtesh/expressive-chat-bubbles@main/docs/images/bubble-studio.png"
    alt="Bubble Studio – visual chat bubble design editor"
    width="100%"
  />
</p>

### Build your own character

Upload your own images and combine different assets to create unique bubble designs.

### Design without limitations

- Upload PNG, JPG, JPEG, and WebP assets.
- Drag and position images.
- Resize and rotate decorations.
- Manage asset layers.
- Customize bubble colors and text.
- Adjust padding and corner radius.
- Customize borders and shadows.
- Preview incoming and outgoing messages.
- Experiment with short, medium, and long messages.

### Save and reuse your designs

- Save your custom designs.
- Import and export design configurations.
- Preview your creations.
- Copy generated React examples.

<p align="center">
  <a href="https://chat-bubbles-five.vercel.app/#/studio">
    <strong>✨ Explore Bubble Studio →</strong>
  </a>
</p>

---

## 🧩 Make it your own

Use a built-in character or customize your bubble's appearance.

\`\`\`tsx
<ChatBubble
  variant="bubu"
  background="#FFF0C2"
  textColor="#352817"
  borderRadius="24px"
  padding="14px 18px"
  maxWidth={320}
>
  My own custom bubble!
</ChatBubble>
\`\`\`

### Incoming and outgoing messages

\`\`\`tsx
<ChatBubble variant="chombe" side="incoming">
  Hey! How are you?
</ChatBubble>

<ChatBubble variant="sunny" side="outgoing">
  I'm doing great!
</ChatBubble>
\`\`\`

### Create custom styles

You can also register reusable bubble styles and use them throughout your application.

\`\`\`tsx
import {
  registerBubbleStyle,
  ChatBubble,
} from "expressive-chat-bubbles";

registerBubbleStyle({
  id: "my-style",
  name: "My Style",
  bubble: {
    background: "#FFE4EC",
    color: "#352817",
    borderRadius: "24px",
    padding: "14px 18px",
    maxWidth: 280,
  },
});

function App() {
  return (
    <ChatBubble variant="my-style">
      Designed by me! ✨
    </ChatBubble>
  );
}
\`\`\`

---

## 📚 More documentation

For additional component options, customization examples, and API details, explore the source code and live demo.

- [GitHub Repository](https://github.com/bettyhabtesh/expressive-chat-bubbles)
- [npm Documentation](https://www.npmjs.com/package/expressive-chat-bubbles)
- [Live Demo](https://chat-bubbles-five.vercel.app/)
- [Bubble Studio](https://chat-bubbles-five.vercel.app/#/studio)

---

## 🛠️ Development

Clone the repository:

\`\`\`bash
git clone https://github.com/bettyhabtesh/expressive-chat-bubbles.git

cd expressive-chat-bubbles

npm install
\`\`\`

Start the development server:

\`\`\`bash
npm run dev
\`\`\`

Build the package:

\`\`\`bash
npm run build
\`\`\`

---

##  Support the project

If you enjoy expressive-chat-bubbles, here are a few ways to support its development:

- ⭐ Star the repository.
- 📦 Try the package in your project.
- 🐛 Report bugs and suggest improvements.
- 💡 Suggest new characters and features.
- 🧑‍💻 Contribute to the project.
- 📢 Share it with other React developers.

<p align="center">
  <a href="https://github.com/bettyhabtesh/expressive-chat-bubbles">
    <img src="https://img.shields.io/badge/⭐_Star_the_project-Express_your_support-ec83a8?style=for-the-badge" alt="Star the project" />
  </a>
</p>

---

<p align="center">
  Made with creativity, React, and a little bit of cuteness.   
</p>

<p align="center">
  <strong>expressive-chat-bubbles</strong>
  <br />
  MIT License · Open Source
</p>