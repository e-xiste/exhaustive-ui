import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InlineAIAssistAction } from '@exhaustive-ui/core/inlineaiassist';

/** Actions of the assistant of the reply box. */
export const REPLY_ACTIONS: (InlineAIAssistAction | 'fix' | 'shorten')[] = [
    { id: 'polite', label: 'Rewrite politer', instructions: 'Rewrite the reply to sound warmer and more polite, keep the facts.', keywords: ['polite', 'kind', 'warm'] },
    { id: 'apology', label: 'Add an apology', instructions: 'Open the reply with a short, sincere apology.', keywords: ['sorry'] },
    'fix',
    'shorten'
];

const sentences = (text: string) => text.match(/[^.!?]+[.!?]*/g)?.map((part) => part.trim()) ?? [text];

const withoutGreeting = (text: string) => text.replace(/^\s*(hello|hi|hey|dear)\b[^,\n]*,?\s*/i, '').trim();

const greeting = (text: string) => text.match(/^\s*((hello|hi|hey|dear)\b[^,\n]*),/i)?.[1];

function rewrite(action: string, text: string, wholeField: boolean): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    switch (action) {
        case 'polite': {
            const hello = greeting(clean);
            const body = withoutGreeting(clean);
            const opening = wholeField ? `${hello ? hello.replace(/^(hi|hey)/i, 'Hello') : 'Hello'}, thank you for your message and for your patience. ` : '';
            const closing = wholeField ? ' Please let me know if there is anything else I can do for you. Have a lovely day!' : '';
            return `${opening}${body.charAt(0).toUpperCase()}${body.slice(1)}${closing}`.replace(/\bASAP\b/g, 'as soon as possible').replace(/\bcan't\b/gi, 'cannot');
        }
        case 'apology':
            return `I am truly sorry for the trouble. ${clean}`;
        case 'fix':
            return clean
                .replace(/\bi\b/g, 'I')
                .replace(/\s+([,.!?])/g, '$1')
                .replace(/(^|[.!?]\s+)([a-z])/g, (_, start, letter) => start + letter.toUpperCase());
        case 'shorten':
            return sentences(clean)
                .slice(0, Math.max(1, Math.ceil(sentences(clean).length / 2)))
                .join(' ');
        default:
            return clean;
    }
}

const ENDINGS: [RegExp, string][] = [
    [/call\s*$/i, ' the customer 30 minutes before delivery.'],
    [/leave( it| the parcel)?\s*$/i, ' with the concierge if nobody answers.'],
    [/door code\s*$/i, ' is on the order, ask the customer if it fails.'],
    [/(floor|stairs)\s*$/i, ', no lift: two people needed for the rugs.'],
    [/pick up\s*$/i, ' the damaged item at the same time.'],
    [/after\s*$/i, ' 5 pm on weekdays.']
];

/**
 * The offline adapter of the inbox, the same fakeAIAssistAdapter as the docs demos: canned rewrites of the reply, an address
 * read from a pasted message, and endings of the delivery instructions. No network, no key.
 */
export const inboxAdapter = fakeAIAssistAdapter({
    latency: 250,
    chunkDelay: 25,
    respond: (request) => {
        if (request.task === 'inline') {
            const { action, prompt, wholeField } = request.context;
            return action === 'prompt' ? `${request.text.trim()} (${prompt})` : rewrite(action, request.text, wholeField);
        }
        if (request.task === 'smart-paste') {
            const lines = request.text
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean);
            const postcode = request.text.match(/\b(\d{5})\s+([A-Z][\p{L}' -]+)/u);
            return {
                name: lines.find((line) => /^\p{Lu}\p{L}+ \p{Lu}\p{L}+$/u.test(line)),
                street: lines.find((line) => /^\d+[\w ]*\s(rue|avenue|boulevard|place|quai|allée|chemin)\b/i.test(line)),
                postcode: postcode?.[1],
                city: postcode?.[2]?.trim(),
                phone: request.text.match(/\+?\d[\d ]{8,}\d/)?.[0]
            };
        }
        return ENDINGS.find(([pattern]) => pattern.test(request.text))?.[1] ?? '';
    }
});
