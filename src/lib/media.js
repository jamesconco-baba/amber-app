export function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch { return ""; }
}
export function formatDuration(sec) {
  if (sec == null) return "";
  const m = Math.floor(sec / 60); const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
export function typeFromMime(mime = "") {
  if (mime.startsWith("audio")) return "voice";
  if (mime.startsWith("video")) return "video";
  if (mime.startsWith("image")) return "photo";
  return "document";
}
export function primaryType(kinds = [], hasNote = false) {
  if (kinds.includes("voice")) return "voice";
  if (kinds.includes("video")) return "video";
  if (kinds.includes("photo")) return "photo";
  if (kinds.includes("document")) return "document";
  return "letter";
}
export const TYPE_LABEL = { voice: "Voice note", video: "Video", photo: "Photo", document: "Document", letter: "Letter" };
export const TYPE_GLYPH = { voice: "◍", video: "▷", photo: "❑", document: "❧", letter: "✎" };
export function initials(name) {
  if (!name) return "·";
  const p = String(name).trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? "")).toUpperCase();
}
export function extFromMime(mime = "") {
  if (mime.includes("webm")) return "webm";
  if (mime.includes("m4a") || mime.includes("mp4a")) return "m4a";
  if (mime.includes("mp4") || mime.includes("mpeg")) return "mp4";
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("pdf")) return "pdf";
  const g = mime.split("/")[1];
  return g ? g.replace(/[^a-z0-9]/gi, "") : "bin";
}
