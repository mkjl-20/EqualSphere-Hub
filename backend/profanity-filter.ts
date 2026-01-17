const BLOCK_WORDS = [
    // Violence & Harm
    "abuse", "assault", "kill", "murder", "rape", "suicide", "threat", "violence", "death", "bomb",

    // Hate Speech & Harassment
    "hate", "racist", "sexist", "homophobic", "transphobic", "nazi", "slur",
];

const FILTER_WORDS = [
    // Profanity (Common)
    "fuck", "shit", "bitch", "cunt", "dick", "pussy", "asshole", "bastard", "damn", "crap", "piss",
    "f*ck", "sh*t", "b*tch", "a$$hole", "fuk", "shithead", "motherfucker", "p*ssy", "d*ck", "c*nt",
    "fck", "btch", "ass", "p0rn", "s3x",

    // Insults
    "idiot", "stupid", "dumb", "jerk", "moron", "retard", "clown", "loser", "ugly", "fat", "stfu",

    // Inappropriate/Provocative
    "naked", "porn", "xxx", "sex",  "erotica", "prostitute", "hoe", "slut", "whore"
];

function escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks if the text contains words that should block the content entirely.
 * Returns true if blocked.
 */
export function isBlockable(text: string): boolean {
    if (!text) return false;

    return BLOCK_WORDS.some(word => {
        const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'gi');
        return regex.test(text);
    });
}

/**
 * Replaces filterable provocative words in a string with asterisks.
 */
export function filterProvocativeWords(text: string): string {
    if (!text) return text;

    let filteredText = text;

    FILTER_WORDS.forEach(word => {
        const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'gi');
        filteredText = filteredText.replace(regex, (match) => '*'.repeat(match.length));
    });

    return filteredText;
}

/**
 * Checks if a string contains any provocative words (both blocking and filtering).
 * Useful for general check if needed, though specific checks are better.
 */
export function hasProvocativeWords(text: string): boolean {
    if (!text) return false;
    return isBlockable(text) || FILTER_WORDS.some(word => {
        const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'gi');
        return regex.test(text);
    });
}
