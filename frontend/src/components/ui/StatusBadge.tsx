import { ASSET_CONDITION_LABELS, ASSET_STATUS_LABELS, type AssetCondition, type AssetStatus } from "../../types/models";

const STATUS_TONE: Record<AssetStatus, "good" | "warn" | "bad" | "idle" | "info"> = {
  AVAILABLE: "info",
  ASSIGNED: "good",
  IN_REPAIR: "warn",
  IN_STORAGE: "idle",
  LOST: "bad",
  STOLEN: "bad",
  DAMAGED: "bad",
  DISPOSED: "idle",
  RETIRED: "idle",
};

const CONDITION_TONE: Record<AssetCondition, "good" | "warn" | "bad" | "idle" | "info"> = {
  NEW: "good",
  EXCELLENT: "good",
  GOOD: "info",
  FAIR: "warn",
  POOR: "warn",
  DAMAGED: "bad",
};

const TONE_CLASSES: Record<string, string> = {
  good: "bg-status-good-bg text-status-good",
  warn: "bg-status-warn-bg text-status-warn",
  bad: "bg-status-bad-bg text-status-bad",
  idle: "bg-status-idle-bg text-status-idle",
  info: "bg-status-info-bg text-status-info",
};

function Badge({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{ASSET_STATUS_LABELS[status]}</Badge>;
}

export function AssetConditionBadge({ condition }: { condition: AssetCondition }) {
  return <Badge tone={CONDITION_TONE[condition]}>{ASSET_CONDITION_LABELS[condition]}</Badge>;
}
