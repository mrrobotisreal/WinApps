import type { CSSProperties } from "react";
import { Cpu, Download, Eye, Globe, Layers, ListOrdered, Mic, Package, PenLine, Smartphone, Upload, AudioWaveform } from "lucide-react";
import type { FlowStep } from "@/content/showcase";
import { FlowBeams } from "./flow-beams";

const ICONS = {
  pen: PenLine,
  mic: Mic,
  wave: AudioWaveform,
  layers: Layers,
  package: Package,
  phone: Smartphone,
  globe: Globe,
  upload: Upload,
  queue: ListOrdered,
  cpu: Cpu,
  eye: Eye,
  download: Download,
} as const;

/**
 * MM162: a real sequence from the page's own text (Сумрак's content pipeline, Media
 * Manipulator's job path), drawn as an ordered list of stage nodes on a dark stage, with
 * hairline connectors in CSS and Magic UI Animated Beams running node to node (FlowBeams,
 * after idle). A row on desktop, a column on phones.
 */
export function ShowcaseFlow({ label, steps }: { label: string; steps: FlowStep[] }) {
  return (
    <figure className="dark wa-stage px-4 py-6 sm:px-6 sm:py-8">
      <figcaption className="mb-6 text-center text-sm text-(--show-muted)">{label}</figcaption>
      <div className="relative">
        {/* The hairline the beams run on: across the icon row on desktop, down it on phones. */}
        <span aria-hidden="true" className="absolute top-6 right-[8%] left-[8%] hidden h-px bg-(--show-edge) md:block" />
        <span aria-hidden="true" className="absolute top-6 bottom-6 left-6 w-px bg-(--show-edge) md:hidden" />
        <ol className="relative grid gap-5 md:grid-cols-6 md:gap-3">
        {steps.map((s, i) => {
          const Icon = ICONS[s.icon];
          return (
            <li key={s.label} className="relative flex items-center gap-4 md:flex-col md:gap-3 md:text-center">
              <span
                data-flow-node=""
                className="wa-flow-node relative z-[2] grid size-12 shrink-0 place-items-center rounded-xl border border-(--show-edge) bg-(--show-raised) text-(--show-accent)"
                style={{ "--i": i } as CSSProperties}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-(--show-text)">{s.label}</span>
                <span className="block text-sm text-(--show-muted)">{s.detail}</span>
              </span>
            </li>
          );
        })}
        </ol>
        <FlowBeams />
      </div>
    </figure>
  );
}
