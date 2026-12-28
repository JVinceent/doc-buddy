/** The longest thing either side can type, in characters. */
export const MAX_TEXT = 1000;
/** The longest recording, in seconds. No countdown shows it, so it is long enough that few answers reach it. */
export const MAX_VOICE_SECONDS = 60;
/** Accounts. Past 72 bytes, a longer password would not be any safer. */
export const MAX_NAME = 20;
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 72;
/** Room for a minute of speech from any phone. */
export const MAX_VOICE_BYTES = 1_500_000;
