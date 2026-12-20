const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Processing: "bg-sky-100 text-sky-800 border-sky-200",
  Shipped: "bg-blue-100 text-blue-800 border-blue-200",
  Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
  Active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Inactive: "bg-red-100 text-red-800 border-red-200",
  "In Stock": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Low Stock": "bg-amber-100 text-amber-800 border-amber-200",
  "Out of Stock": "bg-red-100 text-red-800 border-red-200",
  Verified: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Unverified: "bg-amber-100 text-amber-800 border-amber-200",
};

const DOT_STYLES = {
  Pending: "bg-amber-500",
  Processing: "bg-sky-500",
  Shipped: "bg-blue-600",
  Delivered: "bg-emerald-600",
  Cancelled: "bg-red-600",
  Active: "bg-emerald-600",
  Inactive: "bg-red-600",
  "In Stock": "bg-emerald-600",
  "Low Stock": "bg-amber-500",
  "Out of Stock": "bg-red-600",
  Verified: "bg-emerald-600",
  Unverified: "bg-amber-500",
};

export default function StatusBadge({ status }) {
  const pillClass = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-200";
  const dotClass = DOT_STYLES[status] || "bg-slate-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pillClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {status}
    </span>
  );
}
