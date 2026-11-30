/**
 * MM162: the two showcase project pages (/projects/sumrak and /projects/media-manipulator).
 * Each wears its product's own brand (the sumrak-brand-motion and mm-brand-motion skills) and
 * gets Magic UI pieces the other project pages do not. Everything here restates facts already
 * on the page (content/projects/*.ts); nothing new is claimed.
 */
import { R2 } from "./cdn";

export type ShowcaseBrand = "sumrak" | "mm";

export interface FlowStep {
  label: string;
  detail: string;
  icon: "pen" | "mic" | "wave" | "layers" | "package" | "phone" | "globe" | "upload" | "queue" | "cpu" | "eye" | "download";
}

export interface Showcase {
  brand: ShowcaseBrand;
  /** The product icon in the hero (a local copy, 2x its displayed size). */
  icon: { src: string; size: number };
  /** A tiny copy of the launch film's poster: the Backlight glow behind the film. */
  filmGlow: string;
  /** The hero's rotating line: `lead` then one rotating phrase, `tail` after it. */
  rotate: { lead: string; words: string[]; tail?: string; srText: string };
  /** The section whose screenshots run as a marquee instead of a scroll strip. */
  marqueeSection?: string;
  /** A beamed flow diagram after a section's paragraphs. */
  flow?: { section: string; label: string; steps: FlowStep[] };
  /** Device frame for screenshots. */
  frame: "phone" | "browser";
  /** A sharper copy of a screenshot for the Lens; null means no lens. */
  zoomSrc: (src: string) => string | null;
  /** The address shown in a browser frame. */
  url?: (src: string) => string;
}

const SUMRAK_SHOT = new RegExp(`^${R2.replace(/[.]/g, "\\.")}/sumrak/Screenshot_([0-9A-Za-z]+)_540\\.jpg$`);

const MM_URLS: Record<string, string> = {
  home: "media-manipulator.com",
  tools: "media-manipulator.com/tools",
  darkroom: "media-manipulator.com/tools/content-studio",
  restoration: "media-manipulator.com/tools/ai-image-restoration",
  docscan: "media-manipulator.com/tools/ai-document-scan",
};

export const showcases: Record<string, Showcase> = {
  sumrak: {
    brand: "sumrak",
    icon: { src: "/sumrak/icon-256.webp", size: 96 },
    filmGlow: "/sumrak/promo-glow.webp",
    // The summary's own four pillars, in its order.
    rotate: {
      lead: "Learn Russian through",
      words: ["graded horror fiction.", "spaced repetition.", "blind spoken role-plays.", "ТРКИ exam prep."],
      srText: "Learn Russian through graded horror fiction, spaced repetition, blind spoken role-plays and ТРКИ exam prep.",
    },
    marqueeSection: "progress",
    flow: {
      section: "content",
      label: "How a story pack is made, from draft to phone",
      steps: [
        { label: "Draft", detail: "text drafted and annotated", icon: "pen" },
        { label: "Narrate", detail: "ElevenLabs, my own voice", icon: "mic" },
        { label: "Align", detail: "wav2vec2 word timings", icon: "wave" },
        { label: "Stitch", detail: "a full-story track", icon: "layers" },
        { label: "Publish", detail: "sha256-pinned manifest", icon: "package" },
        { label: "Verify", detail: "checked on the phone", icon: "phone" },
      ],
    },
    frame: "phone",
    zoomSrc: (src) => {
      const m = SUMRAK_SHOT.exec(src);
      return m ? `/sumrak/hd/${m[1]}.webp` : null;
    },
  },
  "media-manipulator": {
    brand: "mm",
    icon: { src: "/media-manipulator/mm-icon-192.webp", size: 72 },
    filmGlow: "/media-manipulator/launch-glow.webp",
    // The summary's first sentence: "converts, compresses, trims, transcribes, restores and edits".
    rotate: {
      lead: "",
      words: ["Convert", "Compress", "Trim", "Transcribe", "Restore", "Edit"],
      tail: "images, video and audio in the browser.",
      srText: "Convert, compress, trim, transcribe, restore and edit images, video and audio in the browser.",
    },
    flow: {
      section: "overview",
      label: "The path of every job, from the browser to the GPU server and back",
      steps: [
        { label: "Your browser", detail: "pick a tool and a file", icon: "globe" },
        { label: "Upload", detail: "presigned S3 for large video", icon: "upload" },
        { label: "Job queue", detail: "quotas, polling and SSE", icon: "queue" },
        { label: "GPU server", detail: "FFmpeg and the AI models", icon: "cpu" },
        { label: "Preview", detail: "see it before you download", icon: "eye" },
        { label: "Download", detail: "or keep it in your account", icon: "download" },
      ],
    },
    frame: "browser",
    zoomSrc: (src) => (src.startsWith("/media-manipulator/") ? src : null),
    url: (src) => MM_URLS[src.split("/").pop()?.replace(/\.webp$/, "") ?? ""] ?? "media-manipulator.com",
  },
};
