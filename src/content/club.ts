/**
 * Club settings. Edit this file to change contact details, social links or
 * the time zone. Leave a value empty ("" or []) when it is not confirmed:
 * the site hides it instead of showing a placeholder.
 */
export const club = {
  name: "Ayan Tech Cricket Club",
  shortName: "Ayan Tech",
  tagline: "Fixtures, results, squad and club news in one place.",
  description:
    "The official website of Ayan Tech Cricket Club: next fixture, latest result, squad, club news and how to join.",
  /**
   * Public address of the site, used for canonical URLs, the sitemap and
   * social previews. NEXT_PUBLIC_SITE_URL overrides it (e.g. for a custom domain).
   */
  siteUrl: "https://ayantech-cricket.vercel.app",
  /** IANA time zone used for every match date and time. Confirm before launch. */
  timeZone: "Asia/Dhaka",
  /** Shown next to match times. */
  timeZoneLabel: "Dhaka time",
  contact: {
    email: "",
    phone: "",
    whatsapp: "",
  },
  /** Verified social accounts only, e.g. { label: "Facebook", href: "https://…" }. */
  socials: [] as { label: string; href: string }[],
};

export type Club = typeof club;
