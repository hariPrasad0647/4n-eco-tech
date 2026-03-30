interface StatusBadgeProps {
  status: "confirmed" | "pending" | "cancelled";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<string, string> = {
    confirmed: "bg-success/10 text-success",
    pending: "bg-warning/10 text-warning",
    cancelled: "bg-destructive/10 text-destructive",
  };

  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
