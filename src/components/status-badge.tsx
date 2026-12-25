import type { ReportStatus } from "@/types/models";

const styles: Record<ReportStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-amber-tint text-amber-ink" },
  approved: { label: "Approved", className: "bg-emerald-tint text-emerald-ink" },
  sent: { label: "Sent", className: "border border-line-strong" },
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  const { label, className } = styles[status];
  return (
    <span className={`inline-flex min-h-6.5 items-center rounded-[3px] px-2.5 text-sm font-medium ${className}`}>
      {label}
    </span>
  );
}
