/** How the screens look. "auto" is dark from 6 PM to 6 AM in the Philippines. */
export const LOOKS = ["auto", "light", "dark"] as const;
export type Look = (typeof LOOKS)[number];

/** Kept in a cookie, so the server draws the right look at once and nothing flashes white at night. */
export const LOOK_COOKIE = "doc-buddy-look";
/** The doctor chooses for her own pages. */
export const DOCTOR_LOOK_COOKIE = "doc-buddy-doctor-look";
export const lookFrom = (saved: string | undefined): Look => LOOKS.find((one) => one === saved) ?? "auto";
