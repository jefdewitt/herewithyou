/** Every configurable limit. The database enforces the lengths too, so change both together. */

/** Lengths in characters. */
export const NOTE_MIN_LENGTH = 30
export const NOTE_MAX_LENGTH = 2000
export const AUTHOR_CONTEXT_MAX_LENGTH = 120

/** The longest valid note fits several times over, in any script. */
export const MAX_REQUEST_BYTES = 16 * 1024

/**
 * One network can be a whole treatment center or meeting, so these are looser than they would be
 * for one person.
 */
export const NOTES_PER_HOUR = 10
export const NOTES_PER_DAY = 20
/** Across everyone. Keeps a flood from burying the review queue. */
export const NOTES_PER_DAY_SITE = 200
