import type { EmojiPickerData, EmojiPickerEmoji, EmojiPickerShortcodes, EmojiPickerSkin, EmojiPickerSkinTone, EmojiPickerSourceEmoji } from '@exhaustive-ui/core/types/emojipicker';

/**
 * Keys of the Emojibase groups, by group index.
 * @group Constants
 */
export const EMOJIPICKER_CATEGORIES = ['smileys-emotion', 'people-body', 'component', 'animals-nature', 'food-drink', 'travel-places', 'activities', 'objects', 'symbols', 'flags'] as const;

/**
 * Skin tones, by tone number: 0 is the default yellow tone, 1 to 5 the Fitzpatrick modifiers from light to dark.
 * @group Constants
 */
export const EMOJIPICKER_SKIN_TONES: readonly EmojiPickerSkinTone[] = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];

/** Code points of the skin tone modifiers, by tone number. */
const TONE_MODIFIERS = ['', '1F3FB', '1F3FC', '1F3FD', '1F3FE', '1F3FF'];

/** The dataset of the picker, normalized. */
export interface EmojiPickerIndex {
    emojis: EmojiPickerEmoji[];
    /** Emojis by base hexcode. */
    byHexcode: Map<string, EmojiPickerEmoji>;
    /** Names of the categories and the skin tones given by the dataset. */
    names: Record<string, string>;
    /** Search keys, in the order of emojis. */
    keys: SearchKey[];
}

interface SearchKey {
    label: string;
    words: string[];
    shortcodes: string[];
    tags: string[];
    unicode: string;
}

/**
 * Lowercase text without accents, for a search that ignores case and diacritics.
 */
export function foldText(text: string): string {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Tones of a skin variation, read from its tone or from the modifiers of its hexcode. */
function tonesOf(skin: EmojiPickerSourceEmoji): number[] {
    if (Array.isArray(skin.tone)) return skin.tone;
    if (typeof skin.tone === 'number') return [skin.tone];
    return skin.hexcode
        .toUpperCase()
        .split('-')
        .map((code) => TONE_MODIFIERS.indexOf(code))
        .filter((tone) => tone > 0);
}

function shortcodeList(value: string | string[] | undefined): string[] {
    return value === undefined ? [] : Array.isArray(value) ? value : [value];
}

/**
 * Normalizes a dataset in the shape of Emojibase, or a plain array of emojis, into the emojis of the picker: emojis without category are left out,
 * skin variations are reduced to the ones with a single tone, shortcodes of the dataset are merged.
 */
export function normalizeEmojiData(source: EmojiPickerData | EmojiPickerSourceEmoji[] | null | undefined, filter?: ((emoji: EmojiPickerEmoji) => boolean) | null): EmojiPickerIndex {
    const data: EmojiPickerData = Array.isArray(source) ? { emojis: source } : (source ?? { emojis: [] });
    const sets: EmojiPickerShortcodes[] = data.shortcodes ? (Array.isArray(data.shortcodes) ? data.shortcodes : [data.shortcodes]) : [];
    const names: Record<string, string> = {};
    const groupKeys: Record<number, string> = {};
    for (const group of data.messages?.groups ?? []) {
        if (group?.key && group.message) names[group.key] = group.message;
        if (group?.key && typeof group.order === 'number') groupKeys[group.order] = group.key;
    }
    for (const tone of data.messages?.skinTones ?? []) {
        if (tone?.key && tone.message) names[tone.key] = tone.message;
    }

    const emojis: EmojiPickerEmoji[] = [];
    const list = Array.isArray(data.emojis) ? data.emojis : [];
    list.forEach((source, position) => {
        const unicode = source?.unicode ?? source?.emoji;
        if (!source || !unicode || !source.hexcode || typeof source.group !== 'number') return;
        const category = groupKeys[source.group] ?? EMOJIPICKER_CATEGORIES[source.group] ?? String(source.group);
        const shortcodes = new Set<string>(source.shortcodes ?? []);
        for (const set of sets) {
            for (const code of shortcodeList(set[source.hexcode])) shortcodes.add(code);
        }
        let skins: EmojiPickerSkin[] | undefined;
        for (const skin of source.skins ?? []) {
            const skinUnicode = skin?.unicode ?? skin?.emoji;
            if (!skinUnicode || !skin.hexcode) continue;
            const tones = tonesOf(skin);
            if (!tones.length || tones.some((tone) => tone !== tones[0])) continue;
            const tone = EMOJIPICKER_SKIN_TONES[tones[0]];
            if (!tone || skins?.some((existing) => existing.tone === tone)) continue;
            (skins ??= []).push({ tone, unicode: skinUnicode, hexcode: skin.hexcode, label: skin.label ?? source.label });
        }
        const emoji: EmojiPickerEmoji = {
            hexcode: source.hexcode,
            unicode,
            label: source.label ?? '',
            category,
            order: typeof source.order === 'number' ? source.order : position,
            tags: source.tags ?? [],
            shortcodes: [...shortcodes],
            ...(typeof source.version === 'number' ? { version: source.version } : {}),
            ...(skins ? { skins } : {})
        };
        if (filter && !filter(emoji)) return;
        emojis.push(emoji);
    });
    emojis.sort((a, b) => a.order - b.order);

    const byHexcode = new Map<string, EmojiPickerEmoji>();
    for (const emoji of emojis) byHexcode.set(emoji.hexcode, emoji);
    const keys = emojis.map((emoji) => {
        const label = foldText(emoji.label);
        return {
            label,
            words: label.split(/[\s:,.()’'-]+/).filter(Boolean),
            shortcodes: emoji.shortcodes.map(foldText),
            tags: emoji.tags.map(foldText),
            unicode: emoji.unicode
        };
    });
    return { emojis, byHexcode, names, keys };
}

/**
 * Keeps the emojis of an index for which the predicate returns true.
 */
export function filterEmojiIndex(index: EmojiPickerIndex, predicate: (emoji: EmojiPickerEmoji) => boolean): EmojiPickerIndex {
    const emojis: EmojiPickerEmoji[] = [];
    const keys: SearchKey[] = [];
    const byHexcode = new Map<string, EmojiPickerEmoji>();
    index.emojis.forEach((emoji, i) => {
        if (!predicate(emoji)) return;
        emojis.push(emoji);
        keys.push(index.keys[i]);
        byHexcode.set(emoji.hexcode, emoji);
    });
    return emojis.length === index.emojis.length ? index : { emojis, keys, byHexcode, names: index.names };
}

/** Score of one term against an emoji, lower is better, -1 when it does not match. */
function termScore(key: SearchKey, term: string): number {
    if (key.label === term || key.shortcodes.includes(term)) return 0;
    if (key.label.startsWith(term) || key.shortcodes.some((code) => code.startsWith(term))) return 1;
    if (key.words.some((word) => word.startsWith(term))) return 2;
    if (key.tags.some((tag) => tag.startsWith(term))) return 3;
    if (key.label.includes(term) || key.shortcodes.some((code) => code.includes(term)) || key.tags.some((tag) => tag.includes(term))) return 4;
    return -1;
}

/**
 * Searches the emojis by name, keyword and shortcode, ignoring case, accents and the colons of a shortcode. Every word of the query has to match;
 * exact names and shortcodes come first, then the beginnings of names, of words and of keywords, then the other matches, in the order of the dataset.
 */
export function searchEmojis(index: EmojiPickerIndex, query: string): EmojiPickerEmoji[] {
    const text = query.trim();
    if (!text) return [];
    const terms = foldText(text)
        .replace(/^:+|:+$/g, '')
        .split(/\s+/)
        .filter(Boolean);
    const scored: { emoji: EmojiPickerEmoji; score: number }[] = [];
    index.keys.forEach((key, i) => {
        if (key.unicode === text) {
            scored.push({ emoji: index.emojis[i], score: -1 });
            return;
        }
        if (!terms.length) return;
        let score = 0;
        for (const term of terms) {
            const termValue = termScore(key, term);
            if (termValue < 0) return;
            score += termValue;
        }
        scored.push({ emoji: index.emojis[i], score });
    });
    return scored.sort((a, b) => a.score - b.score || a.emoji.order - b.emoji.order).map((entry) => entry.emoji);
}

/**
 * The variation of an emoji with a skin tone, undefined when it has none.
 */
export function skinOf(emoji: EmojiPickerEmoji, tone: EmojiPickerSkinTone): EmojiPickerSkin | undefined {
    return tone === 'default' ? undefined : emoji.skins?.find((skin) => skin.tone === tone);
}

/** What the device can draw: the highest emoji version and the flags. */
export interface EmojiSupport {
    version: number;
    flags: boolean;
}

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "Twemoji Mozilla", "EmojiOne Color", "Android Emoji", sans-serif';

const supportCache = new WeakMap<Document, Map<string, EmojiSupport | null>>();

/**
 * Finds the emojis the device can draw in color with a canvas: one sample per emoji version, the most recent first, and a flag. An emoji the system
 * font does not know is drawn as a box or as its parts, without color or wider than one emoji. Null when the canvas cannot tell, for example
 * without any color emoji font: nothing is hidden then.
 */
export function detectEmojiSupport(document: Document, emojis: EmojiPickerEmoji[]): EmojiSupport | null {
    const samples = new Map<number, string>();
    for (const emoji of emojis) {
        if (typeof emoji.version !== 'number' || emoji.category === 'flags') continue;
        const current = samples.get(emoji.version);
        // a single code point says more than a sequence, which can fall back to its parts
        if (!current || (current.includes('‍') && !emoji.unicode.includes('‍'))) samples.set(emoji.version, emoji.unicode);
    }
    if (!samples.size) return null;
    const cacheKey = [...samples.entries()].map(([version, unicode]) => version + unicode).join();
    let cache = supportCache.get(document);
    if (cache?.has(cacheKey)) return cache.get(cacheKey)!;

    let result: EmojiSupport | null = null;
    try {
        const canvas = document.createElement('canvas');
        const size = 20;
        canvas.width = size * 3;
        canvas.height = size;
        const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | null;
        if (context) {
            context.font = `${size - 4}px ${EMOJI_FONT}`;
            context.textBaseline = 'top';
            const reference = context.measureText('\u{1F600}').width;
            const colored = (text: string) => {
                if (context.measureText(text).width > reference * 1.4) return false;
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.fillText(text, 0, 0);
                const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
                for (let i = 0; i < pixels.length; i += 4) {
                    if (pixels[i + 3] > 32 && (Math.abs(pixels[i] - pixels[i + 1]) > 24 || Math.abs(pixels[i + 1] - pixels[i + 2]) > 24)) return true;
                }
                return false;
            };
            if (reference > 0 && colored('\u{1F600}')) {
                const versions = [...samples.keys()].sort((a, b) => b - a);
                const version = versions.find((value) => colored(samples.get(value)!)) ?? 0;
                result = { version, flags: colored('\u{1F1EB}\u{1F1F7}') };
            }
        }
    } catch {
        result = null;
    }
    if (!cache) supportCache.set(document, (cache = new Map()));
    cache.set(cacheKey, result);
    return result;
}

/** Whether an emoji is a country or subdivision flag, made of regional indicators or tag characters. */
export function isFlagSequence(emoji: EmojiPickerEmoji): boolean {
    return /^1F1(E[6-9A-F]|F[0-9A-F])-1F1/.test(emoji.hexcode) || emoji.hexcode.includes('E0067');
}
