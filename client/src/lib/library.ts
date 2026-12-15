export type LibraryConfig = { url: string; publishableKey: string };

export function validConfig(raw: unknown): raw is LibraryConfig {
  if (!raw || typeof raw !== "object" || Object.keys(raw).length !== 2)
    return false;
  const { url, publishableKey } = raw as Partial<LibraryConfig>;
  return (
    typeof url === "string" &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) &&
    typeof publishableKey === "string" &&
    /^sb_publishable_[a-zA-Z0-9_-]+$/.test(publishableKey)
  );
}

export function pdfName(name: string, size: number) {
  if (size <= 0 || size > 10 * 1024 * 1024) return null;
  const normal = name.replace(/\.pdf$/i, ".pdf");
  return /^[A-Za-z0-9][A-Za-z0-9 _-]{0,89}\.pdf$/.test(normal) ? normal : null;
}
