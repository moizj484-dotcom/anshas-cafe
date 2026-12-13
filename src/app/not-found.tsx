import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-gutter py-24">
      <h1 className="text-h2 tracking-tight">We couldn&rsquo;t find that page.</h1>
      <ButtonLink href="/menu" className="mt-6">See the menu</ButtonLink>
    </div>
  );
}
