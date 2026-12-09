const TONES = {
  neutral: "bg-ink-100 text-ink-700 ring-ink-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-brand-50 text-brand-700 ring-brand-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  dark: "bg-brand-600 text-white ring-brand-600",
};

const STATUS_TONE = {
  Approved: "success", Cleared: "success", Ready: "success",
  Rejected: "danger", "Has Rejections": "danger",
  Pending: "warning", "In Progress": "warning", "Awaiting review": "info",
  "No Subjects": "neutral",
};

export default function Badge({ tone = "neutral", dot = true, children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }) {
  return <Badge tone={STATUS_TONE[status] || "neutral"} className={className}>{status}</Badge>;
}
