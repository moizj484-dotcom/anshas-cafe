import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

const base = "inline-flex min-h-11 items-center justify-center rounded-pill px-6 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40";
const variants = {
  primary: "bg-accent-strong text-white hover:bg-ink", // white on #A8431F is about 6:1
  ghost: "border border-ink text-ink hover:bg-ink hover:text-canvas",
} as const;
type Variant = keyof typeof variants;
export const buttonClass = (v: Variant = "primary", extra = "") => `${base} ${variants[v]} ${extra}`;

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={buttonClass(variant, className)} {...p} />;
}
export function ButtonLink({ variant = "primary", className = "", ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...p} />;
}
