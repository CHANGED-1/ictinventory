import type { ReactNode } from "react";

export function PageHeader({
  eyebrow, title, subtitle, actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="px-8 pt-8 pb-6 flex items-start justify-between gap-4 flex-wrap">
      <div>
        {eyebrow && (
          <p className="text-xs font-mono uppercase tracking-wider text-brass-600 mb-1.5">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="text-sm text-ink-500 mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
