/** "Active 5m ago" style label for an offline user. */
export function formatLastSeen(iso?: string | null): string {
  if (!iso) return "Offline";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "Offline";
  const minutes = Math.max(0, Math.floor((Date.now() - t) / 60000));
  if (minutes < 1) return "Active just now";
  if (minutes < 60) return `Active ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Active ${hours}h ago`;
  return `Active ${Math.floor(hours / 24)}d ago`;
}

