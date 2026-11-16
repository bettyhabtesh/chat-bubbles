import type { BubbleStyle } from "../types";
import pigSnout from "../assets/pig-snout.png";
import pigEar from "../assets/pig-ear.png";
import pigEye from "../assets/pig-eye.png";
import pigTail from "../assets/pig-tail.png";

/**
 * Chombe — playful pig silhouette.
 * Snout is the primary silhouette (higher minimum); ear tracks it;
 * eye and tail are details that scale more aggressively on small bubbles.
 */
export const chombeStyle: BubbleStyle = {
  id: "chombe",
  name: "Chombe",
  shape: "chombe",
  animated: true,
  bubble: {
    background: "#fa90aa",
    color: "#ffffff",
    borderRadius: "40px 44px 36px 34px",
    padding: "10px 16px",
    minWidth: 52,
    maxWidth: 280,
    fontWeight: 600,
    fontSize: 15,
  },
  decorations: [
    {
      src: pigSnout,
      alt: "",
      anchor: "left",
      x: -30,
      y: 6,
      width: 38,
      size: 0.26,
      sizeMin: 22,
      sizeMax: 38,
      zIndex: 3,
    },
    {
      src: pigEar,
      alt: "",
      left: 6,
      top: -18,
      width: 32,
      size: 0.2,
      sizeMin: 16,
      sizeMax: 32,
      zIndex: 3,
    },
    {
      src: pigEye,
      alt: "",
      anchor: "left",
      x: 20,
      y: -6,
      width: 9,
      size: 0.055,
      sizeMin: 6,
      sizeMax: 9,
      zIndex: 4,
    },
    {
      src: pigTail,
      alt: "",
      right: -20,
      top: -6,
      width: 26,
      size: 0.15,
      sizeMin: 12,
      sizeMax: 26,
      zIndex: 2,
    },
  ],
};
