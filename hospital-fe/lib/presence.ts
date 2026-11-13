/** "Hoạt động 5 phút trước" style label for an offline user. */
export function formatLastSeen(iso?: string | null): string {
  if (!iso) return "Ngoại tuyến";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "Ngoại tuyến";
  const minutes = Math.max(0, Math.floor((Date.now() - t) / 60000));
  if (minutes < 1) return "Vừa hoạt động";
  if (minutes < 60) return `Hoạt động ${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hoạt động ${hours} giờ trước`;
  return `Hoạt động ${Math.floor(hours / 24)} ngày trước`;
}

