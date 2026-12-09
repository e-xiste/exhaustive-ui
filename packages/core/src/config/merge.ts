/**
 * Merges plain objects key by key: arrays and other values replace the previous ones, and undefined values are skipped.
 * Used for translations, where a partial section must keep the texts it does not set.
 * @param base - The values to start from.
 * @param value - The values to merge in.
 */
export function mergeTranslation<T>(base: T, value: unknown): T {
    if (!isPlainObject(base) || !isPlainObject(value)) {
        return (value === undefined || value === null ? base : value) as T;
    }
    const result: Record<string, unknown> = { ...base };
    for (const [key, entry] of Object.entries(value)) {
        if (entry !== undefined) {
            result[key] = mergeTranslation(result[key], entry);
        }
    }
    return result as T;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
