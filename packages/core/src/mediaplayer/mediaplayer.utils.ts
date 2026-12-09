import { formatMessage } from '@exhaustive-ui/core/config';
import type { MediaPlayerChapter, MediaPlayerLabels } from '@exhaustive-ui/core/types/mediaplayer';

/** Replaces `{0}`, `{1}`... with the arguments. */
export function formatText(text: string, ...args: (string | number)[]): string {
    return text.replace(/\{(\d+)\}/g, (match, index) => (args[+index] !== undefined ? String(args[+index]) : match));
}

/** Whether a number is a usable duration or position. */
export function isTime(value: number | null | undefined): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/** Clamps a value between two bounds. */
export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

/**
 * Formats a position as a clock, `1:05` or `1:02:05`.
 * @param seconds - The position.
 * @param withHours - Whether to write the hours even when they are 0, so that the current time and the duration have the same shape.
 */
export function formatClock(seconds: number, withHours = false): string {
    const total = isTime(seconds) ? Math.floor(seconds) : 0;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const ss = String(s).padStart(2, '0');

    return h > 0 || withHours ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Whether a message is an ICU plural message, such as `{count, plural, one {# hour} other {# hours}}`. */
export function isPluralMessage(text: string | null | undefined): boolean {
    return !!text && /,\s*plural\s*,/.test(text);
}

/**
 * Reads a position aloud, `1 minute 5 seconds`, with the texts of the labels and the plural rules of the locale.
 * `hours`, `minutes` and `seconds` are ICU plural messages; texts written before them, a `{0}` text for one (`hour`) and one for several (`hours`), still work.
 */
export function spokenTime(seconds: number, labels: Pick<MediaPlayerLabels, 'hour' | 'hours' | 'minute' | 'minutes' | 'second' | 'seconds'>, locale?: string): string {
    const total = isTime(seconds) ? Math.floor(seconds) : 0;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    let rules: Intl.PluralRules | null = null;

    try {
        rules = new Intl.PluralRules(locale);
    } catch {
        rules = new Intl.PluralRules('en');
    }
    const part = (value: number, one: string | undefined, other: string) => (isPluralMessage(other) ? formatMessage(other, { 0: value, count: value }, locale || 'en') : formatText(rules!.select(value) === 'one' && one ? one : other, value));
    const parts: string[] = [];

    if (h) parts.push(part(h, labels.hour, labels.hours));
    if (m) parts.push(part(m, labels.minute, labels.minutes));
    if (s || !parts.length) parts.push(part(s, labels.second, labels.seconds));

    return parts.join(' ');
}

/** Text of a WebVTT cue without its tags (voices, classes, timestamps), with its entities decoded. */
export function cueToText(text: string | undefined | null): string {
    if (!text) return '';

    return text
        .replace(/<[^>]*>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ')
        .replace(/&lrm;/g, '‎')
        .replace(/&rlm;/g, '‏')
        .replace(/&amp;/g, '&')
        .trim();
}

/** Sorts the chapters and completes their end with the start of the next one, or with the duration. */
export function normalizeChapters(chapters: MediaPlayerChapter[] | null | undefined, duration: number): Required<MediaPlayerChapter>[] {
    if (!chapters?.length) return [];
    const sorted = chapters.filter((chapter) => chapter && isTime(chapter.start)).sort((a, b) => a.start - b.start);

    return sorted.map((chapter, index) => {
        const next = sorted[index + 1]?.start;
        const end = isTime(chapter.end) ? chapter.end : isTime(next) ? next : isTime(duration) && duration > 0 ? duration : chapter.start;

        return { start: chapter.start, end: Math.max(end, chapter.start), title: chapter.title ?? '' };
    });
}

/** The chapter that contains a position: the last one that starts before it. */
export function chapterAt<T extends MediaPlayerChapter>(chapters: T[], time: number): T | null {
    let found: T | null = null;

    for (const chapter of chapters) {
        if (chapter.start <= time + 0.001) found = chapter;
        else break;
    }
    if (found && found.end !== undefined && found.end > found.start && time > found.end + 0.001) return null;

    return found;
}

/** End of the buffered range that contains a position, else the position itself. */
export function bufferedEnd(ranges: TimeRanges | null | undefined, time: number): number {
    if (!ranges) return 0;
    for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= time + 0.5 && ranges.end(i) >= time) return ranges.end(i);
    }

    return 0;
}
