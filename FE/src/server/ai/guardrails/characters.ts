// Characters that are invisible or change how text is displayed (AI-005). Shared by the input and output validators so both
// sides use one list. Written as escapes on purpose: the raw characters cannot be reviewed.
// ZWNJ, ZWJ and the emoji variation selectors stay allowed one or two at a time, because emoji and some scripts need them.

// Refused outright: controls other than tab and line breaks (C0 and C1), lone surrogates, interlinear annotation marks, the
// blank braille cell, and any run of three or more joiners or variation selectors (a way to encode a hidden message).
const refused = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u2800\uFFF9-\uFFFB\p{Cs}]|[\u200C\u200D\uFE00-\uFE0F]{3,}/u;
// Also refused: every other character Unicode defines as ignorable (bidirectional controls, tags, fillers, extra selectors).
// Only the joiners, the emoji variation selectors and the stray set below are exempt.
const tolerated = /[\u200C\u200D\uFE00-\uFE0F\u00AD\u034F\u061C\u180E\u200B\u200E\u200F\u2060-\u2064\uFEFF]/g;
const ignorable = /\p{Default_Ignorable_Code_Point}/u;
// Harmless leftovers of copy and paste (soft hyphen, zero-width space, direction marks, word joiner, byte order mark).
const stray = /[\u00AD\u034F\u061C\u180E\u200B\u200E\u200F\u2060-\u2064\uFEFF]/g;

export const hasRefusedCharacters = (value: string): boolean => refused.test(value) || ignorable.test(value.replace(tolerated, ""));
export const removeStrayCharacters = (value: string): string => value.replace(stray, "");
/** For model output, which has no reason to carry even a stray one. */
export const hasHiddenCharacters = (value: string): boolean => hasRefusedCharacters(value) || value !== removeStrayCharacters(value);
/** What a reader sees, for comparisons. */
export const removeInvisibleCharacters = (value: string): string => value.replace(/\p{Default_Ignorable_Code_Point}/gu, "");
