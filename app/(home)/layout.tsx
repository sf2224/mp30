import type { Viewport } from "next";
import { MotionGate } from "@/components/MotionGate";
import { Tilt } from "@/components/Tilt";

export const viewport: Viewport = { themeColor: "#ffffff" };

/** The home page is only the two pills: no header, no footer. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="main" tabIndex={-1}>{children}</main>
      <MotionGate />
      <Tilt selector=".duo__pill" />
    </>
  );
}
