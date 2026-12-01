/**
 * Clean dashed rings with round caps that turn slowly in opposite directions and "breathe".
 * Each layer is its own square SVG rotated as a whole element, so the browser composites the
 * motion on the GPU and never repaints the map. Colour comes from currentColor.
 * The square viewBox is centred on the map's ring centre (500, 340), so rotation has no seam.
 * Motion pauses off-screen (data-paused) and is off with reduced motion.
 */
export function RingLayers() {
  return (
    <div className="ua-rings" aria-hidden="true">
      <svg className="ua-rings__layer ua-rings__layer--a" viewBox="-40 -200 1080 1080">
        <circle cx="500" cy="340" r="300" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="280 56 72 56 420 56 140 56 560 189" />
        <circle cx="500" cy="340" r="520" fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.1 18.05" />
      </svg>
      <svg className="ua-rings__layer ua-rings__layer--b" viewBox="-40 -200 1080 1080">
        <circle cx="500" cy="340" r="410" fill="none" stroke="currentColor" strokeOpacity=".8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="460 70 120 70 640 90 300 90 620 116" />
      </svg>
    </div>
  );
}
