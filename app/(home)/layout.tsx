import { MotionGate } from "@/components/MotionGate";

/** The home page is only the two pills: no header, no footer. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="main" tabIndex={-1}>{children}</main>
      <MotionGate />
    </>
  );
}
