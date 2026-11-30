/**
 * Decorative dashed arcs that slowly turn in opposite directions around the map centre.
 * Each layer is its own square SVG rotated as a whole element, so the browser composites
 * the motion on the GPU and never repaints the map. Paused off-screen and with reduced motion.
 * Square viewBox centred on the map's ring centre (500, 340) so rotation has no visible seam.
 */
export function RingLayers({ animate = true }: { animate?: boolean }) {
  return (
    <div className="ua-rings" aria-hidden="true" data-animate={animate ? "on" : "off"}>
      <svg className="ua-rings__layer ua-rings__layer--a" viewBox="-60 -220 1120 1120">
        <circle cx="500" cy="340" r="280" fill="none" stroke="#d9cdf3" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="150 290 60 380 220 659" />
      </svg>
      <svg className="ua-rings__layer ua-rings__layer--b" viewBox="-60 -220 1120 1120">
        <circle cx="500" cy="340" r="400" fill="none" stroke="#ddd3f4" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0.1 9" />
        <circle cx="500" cy="340" r="520" fill="none" stroke="#e4dcf6" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="260 520 120 1366" />
      </svg>
    </div>
  );
}
