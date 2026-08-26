/**
 * Signature element of the design system: every asset tag renders as a
 * miniature version of the physical label that would be printed and
 * stuck on the equipment (Technical Guide §17 / §21) — clipped corner,
 * mono type, a small rivet dot. Used consistently in tables, detail
 * headers, and the QR modal so the on-screen tag always reads like the
 * sticker on the machine.
 */
export function AssetTagChip({ tag, size = "md" }: { tag: string; size?: "sm" | "md" | "lg" }) {
  const sizing =
    size === "lg"
      ? "text-base px-3.5 py-2 gap-2"
      : size === "sm"
      ? "text-[11px] px-2 py-1 gap-1"
      : "text-xs px-2.5 py-1.5 gap-1.5";

  return (
    <span
      className={`tag-chip tag-notch inline-flex items-center border border-ink-800 bg-ink-900 text-paper-50 font-medium ${sizing}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brass-500" aria-hidden="true" />
      {tag}
    </span>
  );
}
