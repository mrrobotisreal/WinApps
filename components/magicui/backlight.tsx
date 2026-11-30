import { useId, type ReactElement } from "react";

/**
 * Magic UI `backlight` (https://magicui.design/r/backlight.json), MM162 (from the
 * media-manipulator-ui MM145 port): a saturated blur of its child's own colours behind it, so
 * the glow comes from the content. The showcase backlights a tiny copy of each launch film's
 * poster (never the playing <video>: an SVG filter over video re-blurs every frame).
 */
type BacklightProps = {
  children?: ReactElement;
  className?: string;
  contentClassName?: string;
  blur?: number;
  saturate?: number;
};

export function Backlight({ blur = 20, saturate = 2.5, children, className, contentClassName }: BacklightProps) {
  const id = useId();
  return (
    <div className={className} aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <filter id={id} y="-50%" x="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blurred" />
          <feColorMatrix type="saturate" in="blurred" values={String(saturate)} />
          <feComposite in="SourceGraphic" operator="over" />
        </filter>
      </svg>
      <div className={contentClassName} style={{ filter: `url(#${id})` }}>
        {children}
      </div>
    </div>
  );
}

export default Backlight;
