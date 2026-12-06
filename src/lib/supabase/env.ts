/**
 * Supabase connection settings. When the URL and publishable key are set, the
 * public site reads fixtures, results, players, tournaments and photos from the
 * database that the admin dashboard edits. Without them, the site keeps using
 * the typed content files in src/content.
 */
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);

export const MEDIA_BUCKET = "media";

/** Public URL of a file in the media bucket. */
export function mediaUrl(path: string) {
  return `${supabaseUrl}/storage/v1/object/public/${MEDIA_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
