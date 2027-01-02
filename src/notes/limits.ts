/** Every configurable limit. The database enforces the lengths too, so change both together. */

/** Lengths in characters. */
export const NOTE_MIN_LENGTH = 30
export const NOTE_MAX_LENGTH = 2000
export const AUTHOR_CONTEXT_MAX_LENGTH = 120

/** The longest valid note fits several times over, in any script. */
export const MAX_REQUEST_BYTES = 16 * 1024

/**
 * Per network, while Jef reads every note by hand. Two rather than one: a network can be a whole
 * treatment center or phone carrier, and it leaves room to try again after a regretted note.
 */
export const NOTES_PER_HOUR = 2
export const NOTES_PER_DAY = 2
/** Across everyone. Caps a day's review at what one person can read. */
export const NOTES_PER_DAY_SITE = 50

/** Notes one reader can keep in their pocket. Plenty, and the list can't grow without end. */
export const MAX_POCKET_NOTES = 100

/** A report's optional explanation, in characters. The database enforces it too. */
export const REPORT_DETAILS_MAX_LENGTH = 500
/** Reports per network. Enough to flag several bad notes, not to flood the queue. */
export const REPORTS_PER_HOUR = 5
/** Reports across everyone in a day. */
export const REPORTS_PER_DAY_SITE = 100
