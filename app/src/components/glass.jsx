// Liquid Glass. Every browser gets blur, tint and lit edges. Chromium can also run an SVG filter
// on what's behind an element, so there the rim bends the backdrop the way a thick lens would.
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from './ui.jsx';

const canBend = typeof window !== 'undefined' && !!window.chrome && /Chrome\//.test(navigator.userAgent);

// Displacement map: flat in the middle, pushing inward toward the rim.
function lensMap(w, h, radius, rim) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), r = Math.min(radius, w / 2, h / 2);
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), depth = r - len - Math.min(Math.max(qx, qy), 0);
    let nx = 0, ny = 0;
    if (len > 0) { nx = (ox / len) * Math.sign(px); ny = (oy / len) * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
    const t = Math.max(0, 1 - Math.max(0, depth) / rim), m = t * t * t;
    img.data[k] = 128 - nx * m * 127; img.data[k + 1] = 128 - ny * m * 127; img.data[k + 2] = 128; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function Glass({ as: As = 'div', radius = 28, rim = 22, bend = 46, blur = 10, className, children, ...props }) {
  const ref = useRef(null), id = `lens${useId().replace(/\W/g, '')}`, [lens, setLens] = useState(null);
  useLayoutEffect(() => {
    if (!canBend) return undefined;
    const measure = () => { const w = Math.round(ref.current.offsetWidth), h = Math.round(ref.current.offsetHeight); if (w && h) setLens((o) => (o?.w === w && o.h === h ? o : { w, h, src: lensMap(w, h, radius, rim) })); };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(ref.current);
    return () => ro.disconnect();
  }, [radius, rim]);
  return (
    <As ref={ref} className={cn('glass', className)} style={{ borderRadius: radius, ...(lens && { backdropFilter: `blur(${blur}px) url(#${id}) saturate(1.7)` }) }} {...props}>
      {lens && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id={id} x="0" y="0" width={lens.w} height={lens.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.src} x="0" y="0" width={lens.w} height={lens.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={bend} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </As>
  );
}
