export { ChatBubble } from "./components/ChatBubble";
export { BubbleStylePicker } from "./components/BubbleStylePicker";
export { BubbleDecorationLayer } from "./components/BubbleDecorationLayer";

export {
  registerBubbleStyle,
  unregisterBubbleStyle,
  getBubbleStyle,
  listBubbleStyles,
  hasBubbleStyle,
  resetBubbleStyles,
  BUILT_IN_STYLE_IDS,
  chombeStyle,
  bubuStyle,
  sunnyStyle,
  poxStyle,
  dramaQueenStyle,
  mimiShyStyle,
  glamDivaStyle,
  froStyle,
  marioStyle,
} from "./themes";

export type { BuiltInStyleId } from "./themes";

export type {
  BubbleDecoration,
  BubbleDecoration as Decoration,
  DecorationAnchor,
  BubbleSide,
  BubbleShapeId,
  BubbleSurfaceStyle,
  BubbleStyle,
  ChatBubbleProps,
  BubbleStylePickerProps,
} from "./types";
