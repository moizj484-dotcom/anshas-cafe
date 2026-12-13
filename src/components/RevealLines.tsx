"use client";
import { motion } from "framer-motion";

/** The page's one orchestrated moment: headline lines rise into place once on load. */
export function RevealLines({ lines, className = "" }: { lines: string[]; className?: string }) {
  return (
    <h1 className={className}>
      {lines.map((l, i) => (
        <span key={l} className="block overflow-hidden pb-[0.08em]">
          <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.2, 0.8, 0.2, 1] }}>{l}</motion.span>
        </span>
      ))}
    </h1>
  );
}
