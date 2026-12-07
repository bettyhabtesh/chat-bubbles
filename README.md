# expressive-chat-bubbles

Expressive, character-based chat bubble components for React.

This is a **presentation library** — not a full chat app. Drop `ChatBubble` into any messaging UI you already have.

## Built-in styles

| ID | Character | Look |
| --- | --- | --- |
| `chombe` | Pig | Soft pink silhouette with head, curly tail, and stubby legs |
| `bubu` | Labubu-inspired | Dark olive bubble with a quirky character peeking from the corner |
| `sunny` | Chick | Bright yellow pill body with a fuzzy chick head on top |
| `pox` | Fox | Warm orange face-frame with ears, paws, and a nose |
| `drama-queen` | Drama Queen | Theatrical coral-to-burgundy bubble with streaming tear details |
| `mimi-shy` | Mimi Shy | Soft lavender bubble with a stitched ring and a shy kitten companion |
| `glam-diva` | Glam Diva | Regal plum bubble with gold trim and a crowned diva |
| `fro` | Fro | Warm cream bubble with a frog head peeking over the top edge |
| `mario` | Mario | Sky-blue bubble held by a separate head and two hands |

Each style has its **own shape treatment**, palette, and decoration layout — not the same rectangle with swapped stickers.

## Install

```bash
npm install expressive-chat-bubbles
```

```tsx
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
<ChatBubble variant="mario">Let's-a go!</ChatBubble>
```

Peer dependencies: `react` and `react-dom` ≥ 18.

## Incoming & outgoing

```tsx
<ChatBubble variant="chombe" side="incoming">Hello!</ChatBubble>
<ChatBubble variant="pox" side="outgoing">Hey!</ChatBubble>
```

`side` only controls alignment / mirroring. It does not manage chat state or sender identity.

## Custom bubbles

```tsx
<ChatBubble
  background="#FFF0C2"
  textColor="#352817"
  borderRadius="24px"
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

### Decoration

Decorations are a data-driven array — any length, any position:

| Prop | Description |
| --- | --- |
| `src` | Image URL |
| `alt` | Accessible alt text (empty for decorative) |
| `anchor` | `top` \| `bottom` \| `left` \| `right` \| corners \| `center` |
| `x` / `y` | Offset from the anchor (px) |
| `left` / `top` / `right` / `bottom` | Free CSS positioning (overrides anchor) |
| `width` / `height` | Size |
| `rotate` / `scale` / `opacity` | Transforms |
| `zIndex` | `< 1` renders behind the content surface |
| `flipX` / `flipY` | Mirroring |
| `flipOnOutgoing` | Set `false` to move artwork to the opposite side for outgoing messages without flipping the face |
| `mirrorOnOutgoing` | Set `false` to keep paired artwork (such as left and right hands) on its intended side |

### Surface props

`background` (solid or CSS gradient), `textColor`, `border`, `borderRadius`, `padding`, `boxShadow`, `maxWidth`, `minWidth`, `fontFamily`, `fontSize`, plus `styleConfig` for full theme overrides.

## Register reusable styles

```tsx
import { registerBubbleStyle, ChatBubble } from "expressive-chat-bubbles";

registerBubbleStyle({
  id: "meadow",
  name: "Meadow",
  shape: "default",
  bubble: {
    background: "linear-gradient(135deg, #dff5c8, #b7e4a4)",
    color: "#24331f",
    borderRadius: "22px 10px 22px 10px",
  },
  decorations: [
    { src: "/leaf.png", anchor: "top-left", width: 48, y: -20 },
  ],
});

<ChatBubble variant="meadow">Hello from Meadow</ChatBubble>
```

## Style picker

Optional UI for settings screens:

```tsx
import { BubbleStylePicker } from "expressive-chat-bubbles";

<BubbleStylePicker value={style} onChange={setStyle} />
```

Shows live previews of built-in (and registered) styles. Accessible radiogroup semantics.

## Architecture

```
Message children
  + independently styled bubble surface
  + character-driven shape module
  + unlimited decorative elements
```

Built-in shapes (`chombe`, `bubu`, `sunny`, `pox`, `drama-queen`, `mimi-shy`,
`glam-diva`, `fro`, `mario`) map to dedicated CSS modules. Custom styles can use
`shape: "default"` or reuse a built-in shape key.

## Demo

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Library build + type declarations |
| `npm test` | Vitest suite |
| `npm run dev` | Demo playground |
| `npm run build:demo` | Static demo build |

## Package exports

```json
{
  ".": { "import": "./dist/expressive-chat-bubbles.js", "types": "./dist/index.d.ts" },
  "./style.css": "./dist/expressive-chat-bubbles.css"
}
```

Character artwork ships inside the published `dist` assets and resolves after install.

## Accessibility

- Message text is real DOM content (not baked into images)
- Decorative images default to `alt=""` / `aria-hidden`
- Enter animation respects `prefers-reduced-motion`
- `BubbleStylePicker` uses `radiogroup` / `radio` roles

## License

MIT
