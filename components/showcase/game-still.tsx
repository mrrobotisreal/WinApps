import Image from "next/image";
import { Lens } from "@/components/magicui/lens";

/** The local captures have enough resolution for a close look at twice the column width. */
export function GameStill({ src, width, height, alt, className }: {
  src: string;
  width: number;
  height: number;
  alt: string;
  className?: string;
}) {
  return (
    <Lens className={className} track="lens" zoomSrc={src} lensSize={184} zoomFactor={2}>
      <Image src={src} width={width} height={height} alt={alt} unoptimized />
    </Lens>
  );
}
