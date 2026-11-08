/**
 * Shared avatar / media URL helpers.
 *
 * Every role (admin, cashier, department manager, doctor, patient) imports
 * from this module instead of re-configuring the backend origin in its own
 * feature folder.
 *
 * The backend stores uploaded files as relative paths such as
 * `/uploads/<uuid>.jfif`, so they must be prefixed with the API origin before
 * a browser can load them. Absolute http(s) URLs are returned unchanged.
 */

const DEFAULT_API_URL = "http://localhost:8080/api/v1";

/** Backend origin (API path stripped), e.g. `http://localhost:8080`. */
export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL)
  .trim()
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/+$/, "");

/** Inline SVG silhouette used wherever a user has no avatar. */
export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Ccircle cx='64' cy='64' r='64' fill='%23E2E8F0'/%3E%3Ccircle cx='64' cy='52' r='24' fill='%2394A3B8'/%3E%3Cpath d='M24 108c0-22.091 17.909-40 40-40s40 17.909 40 40z' fill='%2394A3B8'/%3E%3C/svg%3E";

/** Teal-accented silhouette used for doctors without an avatar. */
export const DEFAULT_DOCTOR_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Ccircle cx='64' cy='64' r='64' fill='%23CCFBF1'/%3E%3Ccircle cx='64' cy='52' r='24' fill='%230D9488'/%3E%3Cpath d='M24 108c0-22.091 17.909-40 40-40s40 17.909 40 40z' fill='%230D9488'/%3E%3C/svg%3E";

/**
 * Resolves an avatar value coming from the backend into a URL the browser can
 * render. Returns `""` when the value is empty or unsafe, so callers can fall
 * back to initials (`""`) or a default image (`resolveAvatarOrDefault`).
 */
export function resolveAvatar(avatar: string | null | undefined): string {
  const value = (avatar ?? "").trim();
  if (!value) return "";

  // Inline data URLs and blob previews (e.g. file picker) are already usable.
  if (/^(data:|blob:)/i.test(value)) return value;

  // Relative path returned by the backend.
  if (value.startsWith("uploads/")) return `${API_ORIGIN}/${value}`;
  if (value.startsWith("/")) return `${API_ORIGIN}${value}`;

  // Absolute or protocol-relative URL.
  const absolute = value.startsWith("//") ? `https:${value}` : value;

  try {
    const url = new URL(absolute);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    if (url.username || url.password) return "";
    return absolute;
  } catch {
    return "";
  }
}

/** Alias for non-avatar media (department images, test results, ...). */
export const resolveMediaUrl = resolveAvatar;

/** Resolves an avatar, falling back to `DEFAULT_AVATAR` when unavailable. */
export function resolveAvatarOrDefault(
  avatar: string | null | undefined
): string {
  return resolveAvatar(avatar) || DEFAULT_AVATAR;
}
