/**
 * Clean dashed rings with round caps that turn slowly in opposite directions and "breathe".
 * Each layer is its own square SVG rotated as a whole element, so the browser composites the
 * motion on the GPU and never repaints the map. Colour comes from currentColor.
 * The square viewBox is centred on the map's ring centre (500, 340), so rotation has no seam.
 * Motion pauses off-screen (data-paused) and is off with reduced motion.
 */
export function RingLayers() {
  const vb = "-220 -380 1440 1440";
  return (
    <div className="ua-rings" aria-hidden="true">
      <svg className="ua-rings__layer ua-rings__layer--a" viewBox={vb}>
        <circle cx="500" cy="340" r="360" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="300 60 80 60 480 60 160 60 640 362" />
      </svg>
      <svg className="ua-rings__layer ua-rings__layer--b" viewBox={vb}>
        <circle cx="500" cy="340" r="520" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="520 80 140 80 760 100 380 100 900 207" />
      </svg>
      <svg className="ua-rings__layer ua-rings__layer--c" viewBox={vb}>
        <circle cx="500" cy="340" r="690" fill="none" stroke="currentColor" strokeOpacity=".75" strokeWidth="3" strokeLinecap="round" strokeDasharray="700 110 180 110 1000 120 460 120 1100 535" />
      </svg>
    </div>
  );
}
