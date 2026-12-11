# expressive-chat-bubbles

Expressive, character-based chat bubble components for React.

`expressive-chat-bubbles` is a **presentation library** for message bubbles with personality. It gives you a reusable `ChatBubble` component, a set of built-in character styles, and a small styling/registry API so you can drop expressive bubbles into an existing chat UI without adopting a full messaging framework.

> This library handles bubble presentation only. It does **not** manage chat state, message ordering, delivery, typing indicators, or sender identity.

## Highlights

- **9 built-in character styles** with distinct shapes, palettes, and decoration layouts.
- **Composable React API**: render any message content as `children`.
- **Incoming/outgoing presentation** via the `side` prop (alignment + decoration mirroring).
- **Data-driven decorations**: add any number of images at named anchors or free coordinates.
- **Custom styles**: override props per bubble or register reusable named styles.
- **Style picker component** for settings screens.
- **TypeScript-first** package with exported types.
- **Accessible by default**: real DOM text, decorative images hidden from assistive tech, reduced-motion support.

## Live demo

- **Demo / preview:** https://chat-bubbles-five.vercel.app/ (see the built-in styles and how they work)
- **Bubble Studio:** https://chat-bubbles-five.vercel.app/#/studio (design and customize bubbles visually)

## Built-in styles

| ID | Name | Character / vibe | Notes |
| --- | --- | --- | --- |
| `chombe` | Chombe | Pig | Soft pink silhouette with snout, ear, eye, and curly tail details |
| `bubu` | Bubu | Labubu-inspired | Dark olive bubble with a quirky character peeking from the corner |
| `sunny` | Sunny | Chick | Bright yellow pill bubble with a fuzzy chick head treatment |
| `pox` | Pox | Fox | Warm orange face-frame with ears/paws/nose character details |
| `drama-queen` | Drama Queen | Theatrical | Coral-to-burgundy bubble with dramatic tear/expressive accents |
| `mimi-shy` | Mimi Shy | Shy kitten | Soft lavender bubble with stitched ring and kitten companion |
| `glam-diva` | Glam Diva | Diva | Regal plum bubble with gold trim and glamorous character art |
| `fro` | Fro | Duck-like charm | Warm cream bubble with a character peeking over the top edge |
| `mario` | Mario | Game-inspired | Sky-blue bubble held by a separate head and two hands |

Each style is a composition (surface styling + shape treatment + decorations), not just a color swap.

## Installation

```bash
npm install expressive-chat-bubbles
```

### Peer dependencies

- `react >= 18`
- `react-dom >= 18`

## Quick start

```tsx
import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";

export function Example() {
  return (
    <>
      <ChatBubble variant="chombe">Hello!</ChatBubble>
      <ChatBubble variant="bubu">This is so cute!</ChatBubble>
      <ChatBubble variant="sunny">Good morning!</ChatBubble>
      <ChatBubble variant="pox">Hey you!</ChatBubble>
      <ChatBubble variant="drama-queen">I'm so done!</ChatBubble>
      <ChatBubble variant="mimi-shy">Aww, thank you!</ChatBubble>
      <ChatBubble variant="glam-diva">Obviously, darling!</ChatBubble>
      <ChatBubble variant="fro">Ribbit hello!</ChatBubble>
      <ChatBubble variant="mario">Let's-a go!</ChatBubble>
    </>
  );
}
```

Import the stylesheet once in your app (for example in your root entry or layout):

```ts
import "expressive-chat-bubbles/style.css";
```

## Core concepts

### 1. `ChatBubble`

`ChatBubble` renders:

- your message content (`children` or `message`) as real DOM text/content,
- a styled bubble surface,
- an optional shape treatment (built-in or custom),
- zero or more decorative image elements.
- an optional built-in theme picker (long-press to personalize).

### 2. Variants (named styles)

A variant is a registered `BubbleStyle` with an `id` (e.g. `chombe`). Built-in variants are registered automatically. You can also register your own styles at runtime.

### 3. Decorations

Decorations are plain data objects (`BubbleDecoration`) describing images positioned around the bubble. They can be anchored (`top-left`, `bottom-right`, etc.) or freely positioned with CSS coordinates.

## Usage

### End-user theme picker (built-in)

Let users personalize their own bubble by long-pressing a message. The picker uses the library's registered styles (built-ins + any custom styles you registered), so it stays in sync automatically.

```tsx
import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";

function ChatMessage() {
  return (
    <ChatBubble
      message="Hello! How are you?"
      variant="chombe"
      enableThemePicker
      onThemeChange={(theme) => console.log(theme)}
    />
  );
}
```

To apply the selected theme to **all of the current user's messages** (and keep other users' messages unchanged), wrap the user's messages in `BubbleThemeProvider`:

```tsx
import { BubbleThemeProvider, ChatBubble } from "expressive-chat-bubbles";

function MyMessages() {
  return (
    <BubbleThemeProvider
      defaultVariant="chombe"
      onVariantChange={(theme) => saveThemeToBackend(theme)} // persist your way
    >
      <ChatBubble side="outgoing" enableThemePicker message="Hi!" />
      <ChatBubble side="outgoing" enableThemePicker message="How are you?" />
    </BubbleThemeProvider>
  );
}

// Someone else's message (not wrapped / no picker) stays independent:
<ChatBubble side="incoming" variant="bubu">Hey!</ChatBubble>
```

Notes:
- `enableThemePicker` is opt-in (default off), so existing integrations are unaffected.
- Long-press (touch/mouse hold) or keyboard (focus + Enter/Space) opens the picker.
- Use `availableThemes` / `availableVariants` to limit choices.
- Use `defaultVariant` for an initial uncontrolled value, or `variant` for a controlled value.
- Use `themeScope="message"` to keep selection local to one bubble even inside a provider.
- The library does not force a storage mechanism; use `onThemeChange` / `onVariantChange` (or provider `storageKey` for optional localStorage convenience).

### Incoming and outgoing messages

Use `side` to control presentation alignment and outgoing mirroring:

```tsx
<ChatBubble variant="chombe" side="incoming">
  Hello!
</ChatBubble>

<ChatBubble variant="pox" side="outgoing">
  Hey!
</ChatBubble>
```

Notes:
- `side` affects layout/presentation only.
- For outgoing messages, decorations are mirrored by default (position/rotation), so character compositions face the expected direction.
- Individual decorations can opt out of mirroring/flip behavior (see [Decoration options](#decoration-options)).

### Per-bubble surface overrides

You can override common surface properties directly:

```tsx
<ChatBubble
  variant="bubu"
  background="#FFF0C2"
  textColor="#352817"
  borderRadius="24px"
  padding="14px 18px"
  maxWidth={320}
>
  Custom surface, same component.
</ChatBubble>
```

### Custom one-off bubble (no variant)

```tsx
<ChatBubble
  background="#FFF0C2"
  textColor="#352817"
  borderRadius="24px"
  boxShadow="0 8px 18px rgba(0,0,0,0.08)"
  decorations={[
    {
      src: "/assets/my-character.png",
      anchor: "bottom-right",
      width: 56,
      x: 8,
      y: 6,
    },
  ]}
>
  My custom bubble!
</ChatBubble>
```

### Add or replace decorations

By default, `decorations` passed to `ChatBubble` are appended to the variant's decorations. Use `replaceDecorations` to replace them instead:

```tsx
<ChatBubble
  variant="sunny"
  decorations={[{ src: "/sparkle.png", anchor: "top-right", width: 20, y: -8 }]}
>
  Extra sparkle!
</ChatBubble>

<ChatBubble
  variant="sunny"
  decorations={[{ src: "/sparkle.png", anchor: "top-right", width: 20, y: -8 }]}
  replaceDecorations
>
  Only my decoration.
</ChatBubble>
```

## API

### `ChatBubble`

```ts
import { ChatBubble } from "expressive-chat-bubbles";
```

#### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | - | Message content rendered inside the bubble |
| `variant` | `string` | - | Built-in or registered style ID |
| `side` | `"incoming" \| "outgoing"` | `"incoming"` | Presentation alignment/mirroring |
| `styleConfig` | `Partial<BubbleStyle>` | - | Style override merged over the resolved variant |
| `background` | `string` | - | Surface background (solid color or CSS gradient/image-compatible value) |
| `textColor` | `string` | - | Text color |
| `borderRadius` | `string` | - | Surface border radius |
| `border` | `string` | - | Surface border shorthand |
| `padding` | `string` | - | Surface padding |
| `boxShadow` | `string` | - | Surface box shadow |
| `maxWidth` | `string \| number` | theme/default | Max bubble width |
| `minWidth` | `string \| number` | theme/default | Min bubble width |
| `fontFamily` | `string` | - | Font family |
| `fontSize` | `string \| number` | - | Font size |
| `decorations` | `BubbleDecoration[]` | - | Decorations to append (or replace) |
| `replaceDecorations` | `boolean` | `false` | Replace theme decorations instead of appending |
| `shape` | `BubbleShapeId` | variant shape | Shape renderer override |
| `className` | `string` | - | Class on the root element |
| `style` | `CSSProperties` | - | Inline style on the root element |
| `contentClassName` | `string` | - | Class on the content element |
| `contentStyle` | `CSSProperties` | - | Inline style on the content element |
| `animated` | `boolean` | theme/default | Enable/disable enter animation |
| `role` | `string` | `"group"` | ARIA role for root element |
| `aria-label` | `string` | - | Accessible label for the bubble |

#### Behavior details

- If no `variant` is found, `ChatBubble` falls back to a neutral default style.
- `styleConfig` is merged over the selected variant.
- Direct surface props (e.g. `background`, `padding`) are applied as convenience overrides.
- The component measures the rendered surface and exposes CSS variables (`--ecb-cw`, `--ecb-ch`) used for responsive decoration sizing/positioning.

### `BubbleDecoration`

A decoration is an image positioned relative to the bubble surface.

```ts
import type { BubbleDecoration } from "expressive-chat-bubbles";
```

| Prop | Type | Description |
| --- | --- | --- |
| `src` | `string` | Image URL/imported asset URL (**required**) |
| `alt` | `string` | Alt text. Use `""` for decorative art (default behavior is decorative) |
| `anchor` | `DecorationAnchor` | Anchor point: `top`, `bottom`, `left`, `right`, `top-left`, `top-right`, `bottom-left`, `bottom-right`, `center` |
| `x` / `y` | `number` | Offset from the anchor (px) |
| `left` / `top` / `right` / `bottom` | `string \| number` | Free CSS positioning (overrides anchor positioning) |
| `width` / `height` | `number \| string` | Size (numeric values are treated as design/max size in the sizing system) |
| `size` | `number` | Preferred width as a fraction of bubble width (`--ecb-cw`) |
| `sizeMin` | `number` | Minimum width in px when using responsive sizing |
| `sizeMax` | `number` | Maximum width in px when using responsive sizing |
| `rotate` | `number` | Rotation in degrees |
| `scale` | `number` | Uniform scale factor |
| `opacity` | `number` | Opacity (`0` to `1`) |
| `zIndex` | `number` | Stacking order; values `< 1` render behind the content surface |
| `flipX` / `flipY` | `boolean` | Flip the artwork |
| `flipOnOutgoing` | `boolean` | When mirrored for outgoing side, also flip artwork (default: `true`). Set `false` to keep faces upright while moving to the opposite side |
| `mirrorOnOutgoing` | `boolean` | Mirror position/rotation for outgoing side (default: `true`). Set `false` for paired elements that must stay on their original side (e.g. left/right hands) |
| `className` | `string` | Extra class on the decoration image |
| `interactive` | `boolean` | Enable pointer events (default is non-interactive) |

#### Positioning modes

- **Anchor mode** (default): set `anchor` + optional `x`/`y` offsets.
- **Free mode**: set any of `left`, `top`, `right`, `bottom` for CSS-style placement.

## Custom styles and the registry

The registry stores reusable `BubbleStyle` objects by `id`.

### Register a custom style

```tsx
import { registerBubbleStyle, ChatBubble } from "expressive-chat-bubbles";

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
    { src: "/leaf.png", anchor: "top-left", width: 48, y: -20 },
  ],
});

export function MeadowMessage() {
  return <ChatBubble variant="meadow">Hello from Meadow</ChatBubble>;
}
```

### Registry functions

```ts
import {
  registerBubbleStyle,
  unregisterBubbleStyle,
  getBubbleStyle,
  listBubbleStyles,
  hasBubbleStyle,
  resetBubbleStyles,
  BUILT_IN_STYLE_IDS,
} from "expressive-chat-bubbles";
```

| Function | Description |
| --- | --- |
| `registerBubbleStyle(style)` | Register or replace a style by `id` |
| `unregisterBubbleStyle(id)` | Remove a custom style (built-in styles cannot be removed) |
| `getBubbleStyle(id)` | Get a style by ID |
| `listBubbleStyles()` | List all registered styles |
| `hasBubbleStyle(id)` | Check if a style exists |
| `resetBubbleStyles()` | Reset registry to built-in styles only (useful for tests) |
| `BUILT_IN_STYLE_IDS` | Readonly tuple of built-in style IDs |

You can also import the built-in style objects directly:

```ts
import {
  chombeStyle,
  bubuStyle,
  sunnyStyle,
  poxStyle,
  dramaQueenStyle,
  mimiShyStyle,
  glamDivaStyle,
  froStyle,
  marioStyle,
} from "expressive-chat-bubbles";
```

## `BubbleStyle` shape

```ts
import type { BubbleStyle } from "expressive-chat-bubbles";
```

A `BubbleStyle` contains:

- `id` / `name`: identity and display name
- `shape`: shape renderer key (`default` or a built-in shape key)
- `bubble`: surface styling (background, color, padding, radius, typography, etc.)
- `decorations`: decoration array
- `className`: optional extra class for shape-specific styling
- `animated`: whether animation is preferred

### Built-in shape keys

The library ships dedicated shape treatments for:

`default`, `chombe`, `bubu`, `sunny`, `pox`, `drama-queen`, `mimi-shy`, `glam-diva`, `fro`, `mario`

Custom styles can use `shape: "default"` or reuse a built-in shape key.

## `BubbleStylePicker`

`BubbleStylePicker` is an optional settings UI that renders selectable live previews.

```tsx
import { useState } from "react";
import { BubbleStylePicker } from "expressive-chat-bubbles";

export function StyleSettings() {
  const [style, setStyle] = useState("chombe");

  return (
    <BubbleStylePicker
      value={style}
      onChange={setStyle}
      previewText="Hi!"
      aria-label="Choose a bubble style"
    />
  );
}
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | - | Selected style ID |
| `onChange` | `(styleId: string) => void` | - | Called when a style is selected |
| `styles` | `string[]` | all registered styles | Style IDs to display |
| `className` | `string` | - | Root class |
| `previewText` | `string` | `"Hi!"` | Text shown in previews |
| `disabled` | `boolean` | `false` | Disable selection |
| `name` | `string` | `"bubble-style"` | Name attribute for radio buttons |
| `aria-label` | `string` | `"Choose a bubble style"` | Radiogroup label |

## Styling and customization tips

- **Start with a built-in variant**, then override with `styleConfig` or surface props.
- **Use `replaceDecorations`** when you want full control over artwork.
- **Use `zIndex < 1`** for decorations that should sit behind the content surface.
- **Use `mirrorOnOutgoing: false`** for paired assets (like left/right hands) that should not swap sides.
- **Use `flipOnOutgoing: false`** for faces/characters that should move sides but remain visually upright.
- **Use `className` / `contentClassName`** for layout integration in your app.

## Accessibility

- Message content is rendered as normal DOM content (selectable/readable by assistive tech).
- Decorative images default to empty alt text and are rendered in an `aria-hidden` layer.
- `BubbleStylePicker` uses `radiogroup`/`radio` semantics and keyboard-focusable controls.
- Enter animation is disabled when the user prefers reduced motion (and can be disabled via `animated={false}`).

## Demo Bubble Studio (local playground)

The demo app includes a **Bubble Studio** (`demo/`) for visually creating custom bubbles on top of the existing `ChatBubble` API.

Try it online: https://chat-bubbles-five.vercel.app/#/studio (main demo: https://chat-bubbles-five.vercel.app/)

It lets you:
- Upload your own images (PNG/JPG/JPEG/WebP), including transparent character parts (heads, hands, ears, tails, stickers, etc.)
- Add uploaded assets to a bubble canvas and arrange them visually (drag, resize, rotate, layer order, delete)
- Customize bubble appearance (background, text, border, radius, padding, shadow, typography)
- Test messages in **Bubble Canvas** and **Chat Preview** modes (incoming/outgoing + short/medium/long message presets)
- Save designs locally in the browser (**My Bubbles**) and reload/edit them later
- Start from a built-in character style and customize a copy without changing the original theme
- Export/import design JSON and copy a generated React example

Notes:
- The studio is a demo tool (not part of the published library API).
- Uploaded assets are stored locally in the browser (IndexedDB) and saved designs/configs in localStorage.
- Generated React examples use placeholder `/assets/...` paths; replace them with your real asset paths/URLs.

## Development

### Prerequisites

- Node.js (LTS recommended)
- npm

### Install and run the demo

```bash
npm install
npm run dev
```

This starts the Vite demo playground (`demo/`) where you can preview built-in styles, incoming/outgoing layouts, and custom bubble configuration.

### Build

```bash
npm run build
```

This runs:

1. Type checking for the library build config
2. Vite library build (`dist/`)
3. Type declaration generation (`tsc -p tsconfig.build.json`)

### Test

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

### Other scripts

| Command | Description |
| --- | --- |
| `npm run build:demo` | Build the demo site |
| `npm run preview` | Preview the demo build locally |

## Project structure

```text
.
├── src/
│   ├── components/        # ChatBubble, BubbleStylePicker, decoration layer
│   ├── themes/            # Built-in styles + registry
│   ├── styles/            # Base and shape-specific CSS modules
│   ├── utils/             # Decoration positioning/mirroring/merge helpers
│   ├── assets/            # Character artwork used by built-in themes
│   ├── types.ts           # Public type definitions
│   └── index.ts           # Package exports
├── demo/                  # Local playground/demo app
├── tests/                 # Vitest + Testing Library tests
├── dist/                  # Build output (generated)
└── README.md
```

## Package exports

The package exposes the component API and a separate stylesheet:

```json
{
  ".": {
    "types": "./dist/index.d.ts",
    "import": "./dist/expressive-chat-bubbles.js"
  },
  "./style.css": "./dist/expressive-chat-bubbles.css"
}
```

Usage:

```ts
import { ChatBubble } from "expressive-chat-bubbles";
import "expressive-chat-bubbles/style.css";
```

Built-in character artwork is bundled into the published `dist` assets.

## Notes / limitations

- This is a UI component library, not a chat transport or state management solution.
- Styles are registered in an in-memory registry (module scope).
- Built-in style IDs are reserved and cannot be unregistered.

## License

MIT. See [`LICENSE`](./LICENSE).
