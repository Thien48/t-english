// Characters that are invisible or change how text is displayed (AI-005). Shared by the input and output validators so both
// sides use one list. Written as escapes on purpose: the raw characters cannot be reviewed.
// ZWNJ, ZWJ and the emoji variation selectors stay allowed one or two at a time, because emoji and some scripts need them.

// Refused outright: controls other than tab and line breaks (C0 and C1), bidirectional embeddings, overrides and isolates,
// deprecated format controls, interlinear annotation marks, the tag block and the supplementary variation selectors, and any
// run of three or more joiners or variation selectors (a way to encode a hidden message).
const refused = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069\u206A-\u206F\uFFF9-\uFFFB\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]|[\u200C\u200D\uFE00-\uFE0F]{3,}/u;
// Harmless leftovers of copy and paste (soft hyphen, zero-width space, direction marks, word joiner, byte order mark).
const stray = /[\u00AD\u034F\u061C\u180E\u200B\u200E\u200F\u2060-\u2064\uFEFF]/g;

export const hasRefusedCharacters = (value: string): boolean => refused.test(value);
export const removeStrayCharacters = (value: string): string => value.replace(stray, "");
/** For model output, which has no reason to carry even a stray one. */
export const hasHiddenCharacters = (value: string): boolean => refused.test(value) || value !== removeStrayCharacters(value);
/** What a reader sees, for comparisons. */
export const removeInvisibleCharacters = (value: string): string => value.replace(/\p{Default_Ignorable_Code_Point}/gu, "");
