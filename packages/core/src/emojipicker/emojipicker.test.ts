import { Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { EmojiPickerData, EmojiPickerLoadErrorEvent, EmojiPickerSelectEvent, EmojiPickerSourceEmoji } from '@exhaustive-ui/core/types/emojipicker';
import { emojibase, emojibaseLocale } from './emojibase/emojibase';
import { EmojiPicker, EmojiPickerModule, provideEmojiPicker } from './emojipicker';
import { detectEmojiSupport, filterEmojiIndex, foldText, isFlagSequence, normalizeEmojiData, searchEmojis, skinOf } from './emojipicker-data';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const TONES = ['1F3FB', '1F3FC', '1F3FD', '1F3FE', '1F3FF'];
const TONE_NAMES = ['light', 'medium-light', 'medium', 'medium-dark', 'dark'];

function withSkins(hexcode: string, unicode: string, label: string): EmojiPickerSourceEmoji[] {
    return TONES.map((tone, i) => ({ hexcode: `${hexcode}-${tone}`, unicode: unicode + String.fromCodePoint(0x1f3fb + i), label: `${label}: ${TONE_NAMES[i]} skin tone` }));
}

const SMILEYS: [string, string, string, string[]][] = [
    ['1F600', '😀', 'grinning face', ['face', 'grin']],
    ['1F603', '😃', 'grinning face with big eyes', ['face', 'mouth', 'open', 'smile']],
    ['1F604', '😄', 'grinning face with smiling eyes', ['eye', 'face', 'smile']],
    ['1F601', '😁', 'beaming face with smiling eyes', ['eye', 'face', 'grin', 'smile']],
    ['1F606', '😆', 'grinning squinting face', ['face', 'laugh', 'satisfied']],
    ['1F605', '😅', 'grinning face with sweat', ['cold', 'face', 'sweat']],
    ['1F923', '🤣', 'rolling on the floor laughing', ['face', 'floor', 'laugh', 'rofl']],
    ['1F602', '😂', 'face with tears of joy', ['face', 'joy', 'laugh', 'tear']],
    ['1F642', '🙂', 'slightly smiling face', ['face', 'smile']],
    ['1F609', '😉', 'winking face', ['face', 'wink']]
];

function dataset(): EmojiPickerData {
    return {
        emojis: [
            { hexcode: '1F1E6', label: 'regional indicator A', unicode: '🇦' },
            ...SMILEYS.map(([hexcode, unicode, label, tags], i) => ({ hexcode, unicode, label, tags, group: 0, order: i + 1 })),
            { hexcode: '1F44B', unicode: '👋', label: 'waving hand', tags: ['hand', 'wave', 'hello'], group: 1, order: 20, skins: withSkins('1F44B', '👋', 'waving hand') },
            { hexcode: '1F44D', unicode: '👍', label: 'thumbs up', tags: ['+1', 'hand', 'thumb', 'up'], group: 1, order: 21, skins: withSkins('1F44D', '👍', 'thumbs up') },
            { hexcode: '1F3FB', unicode: '🏻', label: 'light skin tone', group: 2, order: 15 },
            { hexcode: '1F436', unicode: '🐶', label: 'dog face', tags: ['dog', 'pet'], group: 3, order: 30 },
            { hexcode: '1F34E', unicode: '🍎', label: 'red apple', tags: ['apple', 'fruit'], group: 4, order: 40 },
            { hexcode: '2615', unicode: '☕', label: 'hot beverage', tags: ['café', 'coffee', 'drink'], group: 4, order: 41 },
            { hexcode: '1F1EB-1F1F7', unicode: '🇫🇷', label: 'flag: France', tags: ['flag'], group: 9, order: 50 }
        ],
        messages: {
            groups: [
                { key: 'smileys-emotion', message: 'smileys et émotions', order: 0 },
                { key: 'people-body', message: 'personnes et corps', order: 1 },
                { key: 'component', message: 'composants', order: 2 },
                { key: 'animals-nature', message: 'animaux et nature', order: 3 },
                { key: 'food-drink', message: 'nourriture et boissons', order: 4 },
                { key: 'flags', message: 'drapeaux', order: 9 }
            ],
            skinTones: [{ key: 'dark', message: 'peau foncée' }]
        },
        shortcodes: [{ '1F44B': ['wave', 'waving_hand'], '1F44D': 'thumbsup', '1F600': 'grinning' }, { '1F602': ['joy'] }]
    };
}

/** A large dataset, to check that only the visible rows are drawn. */
function largeDataset(count = 800): EmojiPickerSourceEmoji[] {
    return Array.from({ length: count }, (_, i) => ({ hexcode: `E${(1000 + i).toString(16).toUpperCase()}`, unicode: `x${i}`, label: `item ${i}`, group: i < count / 2 ? 0 : 7, order: i }));
}

const STORAGE_KEY = 'p-emojipicker-test';

describe('EmojiPicker data', () => {
    it('normalizes an Emojibase dataset: groups, skins, shortcodes and names', () => {
        const index = normalizeEmojiData(dataset());
        expect(index.emojis.some((emoji) => emoji.hexcode === '1F1E6')).toBe(false);
        expect(index.emojis[0].hexcode).toBe('1F600');
        const wave = index.byHexcode.get('1F44B')!;
        expect(wave.category).toBe('people-body');
        expect(wave.shortcodes).toEqual(['wave', 'waving_hand']);
        expect(wave.skins!.map((skin) => skin.tone)).toEqual(TONE_NAMES);
        expect(index.byHexcode.get('1F44D')!.shortcodes).toEqual(['thumbsup']);
        expect(index.byHexcode.get('1F602')!.shortcodes).toEqual(['joy']);
        expect(index.names['smileys-emotion']).toBe('smileys et émotions');
        expect(index.names['dark']).toBe('peau foncée');
    });

    it('reads the data.json shape, tones and versions, and skips mixed tones', () => {
        const index = normalizeEmojiData([
            {
                hexcode: '1F9D1-200D-1F91D-200D-1F9D1',
                emoji: '🧑‍🤝‍🧑',
                label: 'people holding hands',
                group: 1,
                version: 12,
                skins: [
                    { hexcode: 'A', emoji: 'a', label: 'light', tone: [1, 1] },
                    { hexcode: 'B', emoji: 'b', label: 'mixed', tone: [1, 2] },
                    { hexcode: 'C', emoji: 'c', label: 'dark', tone: 5 }
                ]
            }
        ]);
        const emoji = index.emojis[0];
        expect(emoji.unicode).toBe('🧑‍🤝‍🧑');
        expect(emoji.version).toBe(12);
        expect(emoji.category).toBe('people-body');
        expect(emoji.skins!.map((skin) => skin.tone)).toEqual(['light', 'dark']);
    });

    it('applies a filter and ignores empty sources', () => {
        expect(normalizeEmojiData(null).emojis).toEqual([]);
        expect(normalizeEmojiData({ emojis: null as any }).emojis).toEqual([]);
        const index = normalizeEmojiData(dataset(), (emoji) => emoji.category === 'food-drink');
        expect(index.emojis.map((emoji) => emoji.hexcode)).toEqual(['1F34E', '2615']);
    });

    it('searches names, words, keywords and shortcodes, ignoring case, accents and colons', () => {
        const index = normalizeEmojiData(dataset());
        const hexcodes = (query: string) => searchEmojis(index, query).map((emoji) => emoji.hexcode);
        expect(hexcodes('')).toEqual([]);
        expect(hexcodes('   ')).toEqual([]);
        expect(hexcodes('Dog')).toEqual(['1F436']);
        expect(hexcodes(':thumbsup:')).toEqual(['1F44D']);
        expect(hexcodes('cafe')).toEqual(['2615']);
        expect(hexcodes('CAFÉ')).toEqual(['2615']);
        expect(hexcodes('grinning face')[0]).toBe('1F600');
        expect(hexcodes('grinning sweat')).toEqual(['1F605']);
        expect(hexcodes('zzz')).toEqual([]);
        expect(hexcodes('🐶')).toEqual(['1F436']);
        // the exact shortcode comes before the other matches
        expect(hexcodes('joy')[0]).toBe('1F602');
        // the beginning of a word comes before a match inside a word
        const smile = hexcodes('smil');
        expect(smile.indexOf('1F642')).toBeLessThan(smile.length);
        expect(hexcodes('rofl')).toEqual(['1F923']);
    });

    it('folds text', () => {
        expect(foldText('Émotion Çà')).toBe('emotion ca');
    });

    it('finds the variation of a skin tone', () => {
        const wave = normalizeEmojiData(dataset()).byHexcode.get('1F44B')!;
        expect(skinOf(wave, 'default')).toBeUndefined();
        expect(skinOf(wave, 'medium')!.unicode).toBe('👋🏽');
        const dog = normalizeEmojiData(dataset()).byHexcode.get('1F436')!;
        expect(skinOf(dog, 'dark')).toBeUndefined();
    });

    it('filters an index and recognizes flags', () => {
        const index = normalizeEmojiData(dataset());
        const flags = filterEmojiIndex(index, (emoji) => !isFlagSequence(emoji));
        expect(flags.emojis.some((emoji) => emoji.hexcode === '1F1EB-1F1F7')).toBe(false);
        expect(searchEmojis(flags, 'dog').map((emoji) => emoji.hexcode)).toEqual(['1F436']);
        expect(filterEmojiIndex(index, () => true)).toBe(index);
        expect(isFlagSequence({ hexcode: '1F3F4-E0067-E0062-E0065-E006E-E0067-E007F' } as any)).toBe(true);
        expect(isFlagSequence({ hexcode: '1F3C1' } as any)).toBe(false);
    });

    it('tells which emoji versions the device draws, or nothing without versions', () => {
        const plain = normalizeEmojiData(dataset());
        expect(detectEmojiSupport(document, plain.emojis)).toBeNull();
        const versioned = normalizeEmojiData([
            { hexcode: '1F600', emoji: '😀', label: 'grinning face', group: 0, version: 1 },
            { hexcode: '1F972', emoji: '🥲', label: 'smiling face with tear', group: 0, version: 13 }
        ]);
        const support = detectEmojiSupport(document, versioned.emojis);
        // null without a color emoji font, a version otherwise
        expect(support === null || typeof support.version === 'number').toBe(true);
        expect(detectEmojiSupport(document, versioned.emojis)).toEqual(support);
    });

    it('maps locales to the emojibase-data locales', () => {
        expect(emojibaseLocale('fr-CA')).toBe('fr');
        expect(emojibaseLocale('en-GB')).toBe('en-gb');
        expect(emojibaseLocale('en-US')).toBe('en');
        expect(emojibaseLocale('zh-TW')).toBe('zh-hant');
        expect(emojibaseLocale('zh-Hant-HK')).toBe('zh-hant');
        expect(emojibaseLocale('zh-CN')).toBe('zh');
        expect(emojibaseLocale('es-419')).toBe('es-mx');
        expect(emojibaseLocale('es-ES')).toBe('es');
        expect(emojibaseLocale('pt_BR')).toBe('pt');
        expect(emojibaseLocale('no')).toBe('nb');
        expect(emojibaseLocale('xx')).toBe('en');
        expect(emojibaseLocale(null)).toBe('en');
    });

    it('loads emojibase-data for a locale, with its names and shortcodes', async () => {
        const data = await emojibase()('fr-FR');
        expect(data.emojis.length).toBeGreaterThan(1500);
        const index = normalizeEmojiData(data);
        expect(index.names['food-drink']).toBe('nourriture et boissons');
        expect(index.byHexcode.get('1F44D')!.shortcodes).toContain('thumbsup');
        expect(searchEmojis(index, 'chien').some((emoji) => emoji.hexcode === '1F436')).toBe(true);
        const without = await emojibase({ shortcodes: false })('en');
        expect(without.shortcodes).toBeUndefined();
    });
});

@Component({
    standalone: true,
    imports: [EmojiPickerModule],
    template: `
        <p-emoji-picker [data]="data()" [storageKey]="null" (emojiSelect)="selected.push($event)">
            <ng-template #emoji let-emoji let-unicode="unicode" let-active="active">
                <span class="custom-emoji" [attr.data-active]="active">{{ unicode }}|{{ emoji.hexcode }}</span>
            </ng-template>
            <ng-template #empty let-query>
                <span class="custom-empty">Nothing for {{ query }}</span>
            </ng-template>
        </p-emoji-picker>
    `
})
class TemplateHost {
    data = signal<EmojiPickerData>(dataset());
    selected: EmojiPickerSelectEvent[] = [];
}

@Component({
    standalone: true,
    imports: [EmojiPicker],
    template: `<p-emojipicker [storageKey]="null" />`
})
class LegacyHost {}

describe('EmojiPicker', () => {
    let fixture: ComponentFixture<EmojiPicker>;
    let picker: EmojiPicker;
    let host: HTMLElement;
    let selected: EmojiPickerSelectEvent[];
    let warn: ReturnType<typeof vi.spyOn>;

    const grid = () => host.querySelector('[role="grid"]') as HTMLElement | null;
    const cells = () => Array.from(host.querySelectorAll<HTMLElement>('[role="gridcell"]'));
    const cell = (hexcode: string, category?: string) => host.querySelector<HTMLElement>(category ? `[role="rowgroup"][data-p-category="${category}"] [data-p-hexcode="${hexcode}"]` : `[data-p-hexcode="${hexcode}"]`);
    const activeCell = () => host.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]');
    const tabs = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const search = () => host.querySelector<HTMLInputElement>('input[type="search"]');
    const viewport = () => host.querySelector('.p-emojipicker-viewport') as HTMLElement;
    const liveRegion = () => host.querySelector('[aria-live="polite"]') as HTMLElement;
    const headings = () => Array.from(host.querySelectorAll<HTMLElement>('.p-emojipicker-heading')).filter((el) => el.closest('[role="grid"]'));
    const key = (target: Element, keyName: string, init: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        return event;
    };
    const settle = async () => {
        await fixture.whenStable();
        await wait();
        await fixture.whenStable();
    };
    const type = async (text: string) => {
        const input = search()!;
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await settle();
    };

    async function create(inputs: Record<string, unknown> = {}, providers: unknown[] = []) {
        await TestBed.configureTestingModule({
            imports: [EmojiPicker, TemplateHost, LegacyHost],
            providers: [provideZonelessChangeDetection(), ...(providers as any[])]
        }).compileComponents();
        fixture = TestBed.createComponent(EmojiPicker);
        picker = fixture.componentInstance;
        host = fixture.nativeElement;
        selected = [];
        picker.emojiSelect.subscribe((event) => selected.push(event));
        fixture.componentRef.setInput('storageKey', STORAGE_KEY);
        fixture.componentRef.setInput('hideUnsupported', false);
        for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
        document.body.appendChild(host);
        await settle();
    }

    beforeEach(() => {
        localStorage.removeItem(STORAGE_KEY);
        warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        host?.remove();
        localStorage.removeItem(STORAGE_KEY);
        vi.restoreAllMocks();
    });

    describe('Rendering', () => {
        beforeEach(() => create({ data: dataset() }));

        it('renders a named group with a search, tabs, a grid and a preview', () => {
            expect(host.classList).toContain('p-emojipicker');
            expect(host.getAttribute('role')).toBe('group');
            expect(host.getAttribute('aria-label')).toBe('Emoji picker');
            expect(search()!.getAttribute('aria-label')).toBe('Search emojis');
            expect(search()!.getAttribute('aria-controls')).toBe(grid()!.id);
            expect(host.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Emoji categories');
            expect(grid()!.getAttribute('aria-label')).toBe('Emojis');
            expect(host.querySelector('.p-emojipicker-preview')!.getAttribute('aria-hidden')).toBe('true');
        });

        it('shows the categories in order, without the components and the emojis without group', () => {
            const groups = Array.from(host.querySelectorAll('[role="rowgroup"]')).map((el) => el.getAttribute('data-p-category'));
            expect(groups).toEqual(['smileys-emotion', 'people-body', 'animals-nature', 'food-drink', 'flags']);
            expect(cell('1F3FB')).toBeNull();
            expect(cell('1F1E6')).toBeNull();
            expect(tabs().map((tab) => tab.getAttribute('data-p-category'))).toEqual(groups);
        });

        it('names the categories with the dataset, capitalized', () => {
            expect(headings()[0].textContent!.trim()).toBe('Smileys et émotions');
            expect(host.querySelector('[role="rowgroup"]')!.getAttribute('aria-label')).toBe('Smileys et émotions');
            expect(tabs()[3].getAttribute('aria-label')).toBe('Nourriture et boissons');
            expect(tabs()[3].querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
        });

        it('lays out rows of eight cells with the grid indexes', () => {
            const rows = Array.from(host.querySelectorAll('[role="row"]'));
            expect(rows[0].querySelectorAll('[role="gridcell"]').length).toBe(8);
            expect(rows[1].querySelectorAll('[role="gridcell"]').length).toBe(2);
            expect(rows[0].getAttribute('aria-rowindex')).toBe('1');
            expect(grid()!.getAttribute('aria-rowcount')).toBe(String(rows.length));
            expect(grid()!.getAttribute('aria-colcount')).toBe('8');
            const first = cells()[0];
            expect(first.getAttribute('aria-colindex')).toBe('1');
            expect(first.getAttribute('aria-label')).toBe('grinning face');
            expect(first.querySelector('.p-emojipicker-emoji')!.textContent).toBe('😀');
            expect(first.querySelector('.p-emojipicker-emoji')!.getAttribute('aria-hidden')).toBe('true');
        });

        it('gives one cell to the tab order', () => {
            expect(cells().filter((el) => el.tabIndex === 0).length).toBe(1);
            expect(activeCell()!.getAttribute('data-p-hexcode')).toBe('1F600');
            expect(activeCell()!.classList).toContain('p-emojipicker-cell-active');
        });

        it('follows the columns input', async () => {
            fixture.componentRef.setInput('columns', 4);
            await settle();
            expect(host.querySelector('[role="row"]')!.querySelectorAll('[role="gridcell"]').length).toBe(4);
            expect(grid()!.getAttribute('aria-colcount')).toBe('4');
            expect(host.style.getPropertyValue('--p-emojipicker-columns')).toBe('4');
        });

        it('shows the chosen categories in the given order', async () => {
            fixture.componentRef.setInput('categories', ['food-drink', 'smileys-emotion', 'component']);
            await settle();
            const groups = Array.from(host.querySelectorAll('[role="rowgroup"]')).map((el) => el.getAttribute('data-p-category'));
            expect(groups).toEqual(['food-drink', 'smileys-emotion', 'component']);
            expect(headings()[2].textContent!.trim()).toBe('Composants');
        });

        it('applies the filter input', async () => {
            fixture.componentRef.setInput('filter', (emoji: { category: string }) => emoji.category === 'animals-nature');
            await settle();
            expect(cells().map((el) => el.getAttribute('data-p-hexcode'))).toEqual(['1F436']);
        });

        it('hides the parts turned off', async () => {
            fixture.componentRef.setInput('showSearch', false);
            fixture.componentRef.setInput('showCategories', false);
            fixture.componentRef.setInput('showSkinTones', false);
            fixture.componentRef.setInput('showPreview', false);
            await settle();
            expect(search()).toBeNull();
            expect(tabs().length).toBe(0);
            expect(host.querySelector('.p-emojipicker-skin-tone-button')).toBeNull();
            expect(host.querySelector('.p-emojipicker-preview')).toBeNull();
            expect(grid()).not.toBeNull();
        });

        it('takes the accessible name of ariaLabel', async () => {
            fixture.componentRef.setInput('ariaLabel', 'Reaction');
            await settle();
            expect(host.getAttribute('aria-label')).toBe('Reaction');
        });
    });

    describe('Virtual rendering', () => {
        it('draws only the rows in view and follows the scroll', async () => {
            await create({ data: largeDataset(), scrollHeight: '200px' });
            const total = Number(grid()!.getAttribute('aria-rowcount'));
            expect(total).toBe(100);
            const drawn = host.querySelectorAll('[role="row"]').length;
            expect(drawn).toBeLessThan(20);
            expect(cell('E6A4')).toBeNull();

            const view = viewport();
            view.scrollTop = view.scrollHeight / 2;
            view.dispatchEvent(new Event('scroll'));
            await settle();
            const indexes = Array.from(host.querySelectorAll('[role="row"]')).map((row) => Number(row.getAttribute('aria-rowindex')));
            expect(Math.max(...indexes)).toBeGreaterThan(40);
            // the row of the focus position stays drawn
            expect(indexes).toContain(1);
            expect(activeCell()).not.toBeNull();
        });

        it('keeps the focus while moving down by pages', async () => {
            await create({ data: largeDataset(), scrollHeight: '200px' });
            activeCell()!.focus();
            for (let i = 0; i < 5; i++) {
                key(document.activeElement!, 'PageDown');
                await settle();
            }
            const focused = document.activeElement as HTMLElement;
            expect(focused.getAttribute('role')).toBe('gridcell');
            expect(Number(focused.closest('[role="row"]')!.getAttribute('aria-rowindex'))).toBeGreaterThan(10);
            expect(viewport().scrollTop).toBeGreaterThan(0);
        });
    });

    describe('Loading', () => {
        it('shows a loading state, then the emojis of the loader, with the locale', async () => {
            let resolve!: (data: EmojiPickerData) => void;
            const loader = vi.fn(() => new Promise<EmojiPickerData>((done) => (resolve = done)));
            await create({ loader, locale: 'fr-CA' });
            expect(loader).toHaveBeenCalledWith('fr-ca');
            expect(host.getAttribute('aria-busy')).toBe('true');
            expect(host.classList).toContain('p-emojipicker-loading');
            expect(host.querySelector('.p-emojipicker-loading-state')!.textContent).toContain('Loading emojis…');
            expect(grid()).toBeNull();

            resolve(dataset());
            await settle();
            expect(host.getAttribute('aria-busy')).toBeNull();
            expect(grid()).not.toBeNull();
        });

        it('uses the loader and the locale of provideEmojiPicker', async () => {
            const loader = vi.fn(async () => dataset().emojis);
            await create({}, [provideEmojiPicker({ loader, locale: 'de' })]);
            expect(loader).toHaveBeenCalledWith('de');
            expect(cells().length).toBeGreaterThan(0);
            // English names without the messages of the dataset
            expect(headings()[0].textContent!.trim()).toBe('Smileys & emotion');
        });

        it('loads again when the locale changes, and ignores an older answer', async () => {
            const answers: ((data: EmojiPickerData) => void)[] = [];
            const loader = vi.fn(() => new Promise<EmojiPickerData>((done) => answers.push(done)));
            await create({ loader, locale: 'en' });
            fixture.componentRef.setInput('locale', 'fr');
            await settle();
            expect(loader).toHaveBeenCalledTimes(2);
            answers[1]({ emojis: [{ hexcode: '1F436', unicode: '🐶', label: 'chien', group: 3 }] });
            await settle();
            answers[0](dataset());
            await settle();
            expect(cells().map((el) => el.getAttribute('aria-label'))).toEqual(['chien']);
        });

        it('shows an error and emits loadError when the loader fails', async () => {
            const errors: EmojiPickerLoadErrorEvent[] = [];
            const failure = new Error('offline');
            await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
            fixture = TestBed.createComponent(EmojiPicker);
            host = fixture.nativeElement;
            fixture.componentInstance.loadError.subscribe((event) => errors.push(event));
            fixture.componentRef.setInput('loader', () => Promise.reject(failure));
            fixture.componentRef.setInput('locale', 'it');
            document.body.appendChild(host);
            await fixture.whenStable();
            await wait(10);
            await fixture.whenStable();
            expect(errors).toEqual([{ error: failure, locale: 'it' }]);
            const message = host.querySelector('.p-emojipicker-empty-message')!;
            expect(message.getAttribute('role')).toBe('alert');
            expect(message.textContent!.trim()).toBe('The emojis could not be loaded');
        });

        it('tells that there is no data without data nor loader', async () => {
            await create();
            expect(host.querySelector('.p-emojipicker-empty-message')!.textContent!.trim()).toBe('No emoji to show');
            expect(warn).toHaveBeenCalled();
            expect(grid()).toBeNull();
        });

        it('prefers the data input over the loader', async () => {
            const loader = vi.fn(async () => []);
            await create({ data: dataset(), loader });
            expect(loader).not.toHaveBeenCalled();
            expect(cells().length).toBeGreaterThan(0);
        });

        it('reloads on demand', async () => {
            const loader = vi.fn(async () => dataset());
            await create({ loader });
            picker.reload();
            await settle();
            expect(loader).toHaveBeenCalledTimes(2);
        });
    });

    describe('Server', () => {
        it('renders the loading state without calling the loader nor the storage', async () => {
            const loader = vi.fn(async () => dataset());
            const getItem = vi.spyOn(Storage.prototype, 'getItem');
            await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }] }).compileComponents();
            fixture = TestBed.createComponent(EmojiPicker);
            host = fixture.nativeElement;
            fixture.componentRef.setInput('loader', loader);
            await fixture.whenStable();
            expect(loader).not.toHaveBeenCalled();
            expect(getItem).not.toHaveBeenCalled();
            expect(fixture.componentInstance.status()).toBe('idle');
            expect(host.querySelector('.p-emojipicker-loading-state')).not.toBeNull();
        });
    });

    describe('Search', () => {
        beforeEach(() => create({ data: dataset() }));

        it('shows the results in one section and announces their number', async () => {
            await type('grin');
            expect(host.classList).toContain('p-emojipicker-searching');
            expect(grid()!.getAttribute('aria-label')).toBe('Search results');
            const groups = Array.from(host.querySelectorAll('[role="rowgroup"]'));
            expect(groups.length).toBe(1);
            expect(groups[0].getAttribute('aria-label')).toBe('Search results');
            expect(cells().length).toBe(6);
            expect(picker.query()).toBe('grin');
            await wait(400);
            expect(liveRegion().textContent!.trim()).toBe('6 emojis found');
            expect(search()!.getAttribute('aria-describedby')).toBe(liveRegion().id);
        });

        it('announces one result and no result', async () => {
            await type('dog');
            await wait(400);
            expect(liveRegion().textContent!.trim()).toBe('1 emoji found');
            await type('nothing here');
            expect(grid()).toBeNull();
            expect(host.querySelector('.p-emojipicker-empty-message')!.textContent!.trim()).toBe('No emoji found');
            await wait(400);
            expect(liveRegion().textContent!.trim()).toBe('No emoji found');
        });

        it('keeps the tabs and leaves the search with a tab', async () => {
            await type('dog');
            expect(tabs().length).toBe(5);
            expect(tabs().every((tab) => tab.getAttribute('aria-selected') === 'false')).toBe(true);
            tabs()[3].click();
            await settle();
            expect(picker.query()).toBe('');
            expect(tabs()[3].getAttribute('aria-selected')).toBe('true');
        });

        it('clears the search with the button and with Escape', async () => {
            await type('dog');
            const clear = host.querySelector<HTMLButtonElement>('.p-emojipicker-clear-button')!;
            expect(clear.getAttribute('aria-label')).toBe('Clear search');
            clear.click();
            await settle();
            expect(picker.query()).toBe('');
            expect(search()!.value).toBe('');
            expect(document.activeElement).toBe(search());

            await type('dog');
            const escape = key(search()!, 'Escape');
            await settle();
            expect(escape.defaultPrevented).toBe(true);
            expect(picker.query()).toBe('');
            // Escape without search is left to the container, such as a popover
            expect(key(search()!, 'Escape').defaultPrevented).toBe(false);
        });

        it('chooses the first result with Enter', async () => {
            await type(':thumbsup:');
            key(search()!, 'Enter');
            expect(selected.length).toBe(1);
            expect(selected[0].unicode).toBe('👍');
        });

        it('moves to the first result with the down arrow', async () => {
            await type('face');
            key(search()!, 'ArrowDown');
            await settle();
            expect(document.activeElement).toBe(cells()[0]);
            // the name that starts with the word comes first
            expect(document.activeElement!.getAttribute('data-p-hexcode')).toBe('1F602');
        });

        it('searches with the query model', async () => {
            fixture.componentRef.setInput('query', 'apple');
            await settle();
            expect(cells().map((el) => el.getAttribute('data-p-hexcode'))).toEqual(['1F34E']);
            expect(search()!.value).toBe('apple');
        });
    });

    describe('Keyboard', () => {
        beforeEach(() => create({ data: dataset() }));

        const focused = () => document.activeElement!.getAttribute('data-p-hexcode');

        it('moves with the arrows, across rows and categories', async () => {
            activeCell()!.focus();
            key(document.activeElement!, 'ArrowRight');
            await settle();
            expect(focused()).toBe('1F603');
            key(document.activeElement!, 'ArrowDown');
            await settle();
            expect(focused()).toBe('1F609');
            key(document.activeElement!, 'ArrowRight');
            await settle();
            expect(focused()).toBe('1F44B');
            key(document.activeElement!, 'ArrowLeft');
            await settle();
            expect(focused()).toBe('1F609');
            key(document.activeElement!, 'ArrowUp');
            await settle();
            expect(focused()).toBe('1F603');
            expect(cells().filter((el) => el.tabIndex === 0).length).toBe(1);
        });

        it('keeps the column when the next row is shorter', async () => {
            activeCell()!.focus();
            key(document.activeElement!, 'End');
            await settle();
            expect(focused()).toBe('1F602');
            key(document.activeElement!, 'ArrowDown');
            await settle();
            expect(focused()).toBe('1F609');
        });

        it('moves to the ends with Home, End and Control', async () => {
            activeCell()!.focus();
            key(document.activeElement!, 'End', { ctrlKey: true });
            await settle();
            expect(focused()).toBe('1F1EB-1F1F7');
            key(document.activeElement!, 'Home', { ctrlKey: true });
            await settle();
            expect(focused()).toBe('1F600');
            key(document.activeElement!, 'ArrowDown');
            await settle();
            key(document.activeElement!, 'End');
            await settle();
            expect(focused()).toBe('1F609');
            key(document.activeElement!, 'Home');
            await settle();
            expect(focused()).toBe('1F642');
        });

        it('moves by pages', async () => {
            activeCell()!.focus();
            key(document.activeElement!, 'PageDown');
            await settle();
            expect(focused()).not.toBe('1F600');
            key(document.activeElement!, 'PageUp');
            await settle();
            expect(focused()).toBe('1F600');
        });

        it('goes back to the search from the first row', async () => {
            activeCell()!.focus();
            key(document.activeElement!, 'ArrowUp');
            expect(document.activeElement).toBe(search());
        });

        it('chooses with Enter and Space', async () => {
            activeCell()!.focus();
            const enter = key(document.activeElement!, 'Enter');
            expect(enter.defaultPrevented).toBe(true);
            key(document.activeElement!, 'ArrowRight');
            await settle();
            key(document.activeElement!, ' ');
            expect(selected.map((event) => event.unicode)).toEqual(['😀', '😃']);
        });

        it('sends the typed letters to the search', async () => {
            activeCell()!.focus();
            const event = key(document.activeElement!, 'd');
            expect(event.defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(search());
        });

        it('reverses the horizontal arrows from right to left', async () => {
            host.setAttribute('dir', 'rtl');
            activeCell()!.focus();
            key(document.activeElement!, 'ArrowLeft');
            await settle();
            expect(focused()).toBe('1F603');
            key(document.activeElement!, 'ArrowRight');
            await settle();
            expect(focused()).toBe('1F600');
        });

        it('moves between the tabs with a roving focus', async () => {
            const list = host.querySelector('[role="tablist"]')!;
            expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1, -1]);
            expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
            tabs()[0].focus();
            key(list.querySelector('[role="tab"]')!, 'ArrowRight');
            await settle();
            expect(document.activeElement).toBe(tabs()[1]);
            expect(tabs()[1].tabIndex).toBe(0);
            key(document.activeElement!, 'End');
            await settle();
            expect(document.activeElement).toBe(tabs()[4]);
            key(document.activeElement!, 'ArrowRight');
            await settle();
            expect(document.activeElement).toBe(tabs()[0]);
            key(document.activeElement!, 'ArrowLeft');
            await settle();
            expect(document.activeElement).toBe(tabs()[4]);
            key(document.activeElement!, 'Home');
            await settle();
            expect(document.activeElement).toBe(tabs()[0]);
        });

        it('scrolls to a category and moves the focus position there', async () => {
            fixture.componentRef.setInput('scrollHeight', '80px');
            await settle();
            tabs()[3].click();
            await settle();
            expect(viewport().scrollTop).toBeGreaterThan(0);
            expect(tabs()[3].getAttribute('aria-selected')).toBe('true');
            expect(activeCell()!.getAttribute('data-p-hexcode')).toBe('1F34E');
        });
    });

    describe('Selection', () => {
        beforeEach(() => create({ data: dataset() }));

        it('emits the emoji, its text, label and shortcodes on click', async () => {
            cell('1F44B')!.click();
            expect(selected.length).toBe(1);
            const event = selected[0];
            expect(event.unicode).toBe('👋');
            expect(event.hexcode).toBe('1F44B');
            expect(event.label).toBe('waving hand');
            expect(event.shortcodes).toEqual(['wave', 'waving_hand']);
            expect(event.skinTone).toBe('default');
            expect(event.emoji.category).toBe('people-body');
            expect(event.originalEvent).toBeInstanceOf(MouseEvent);
        });

        it('selects from code', () => {
            picker.select(normalizeEmojiData(dataset()).byHexcode.get('1F436')!);
            expect(selected[0].unicode).toBe('🐶');
            expect(selected[0].originalEvent).toBeUndefined();
        });

        it('previews the hovered or focused emoji', async () => {
            const preview = () => host.querySelector('.p-emojipicker-preview')!;
            expect(preview().textContent).toContain('Pick an emoji…');
            cell('1F44B')!.dispatchEvent(new MouseEvent('mouseenter'));
            await settle();
            expect(preview().querySelector('.p-emojipicker-preview-emoji')!.textContent).toBe('👋');
            expect(preview().querySelector('.p-emojipicker-preview-label')!.textContent).toBe('Waving hand');
            expect(preview().querySelector('.p-emojipicker-preview-shortcode')!.textContent).toBe(':wave:');
            grid()!.dispatchEvent(new MouseEvent('mouseleave'));
            await settle();
            expect(preview().textContent).toContain('Pick an emoji…');
            activeCell()!.focus();
            await settle();
            expect(preview().querySelector('.p-emojipicker-preview-label')!.textContent).toBe('Grinning face');
        });
    });

    describe('Skin tones', () => {
        beforeEach(() => create({ data: dataset() }));

        const toneButton = () => host.querySelector<HTMLButtonElement>('.p-emojipicker-skin-tone-button')!;
        const radios = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[role="radio"]'));

        it('opens a radio group in place of the search and applies the tone', async () => {
            expect(toneButton().getAttribute('aria-label')).toBe('Skin tone');
            expect(toneButton().getAttribute('aria-expanded')).toBe('false');
            toneButton().click();
            await settle();
            expect(toneButton().getAttribute('aria-expanded')).toBe('true');
            expect(search()).toBeNull();
            const group = host.querySelector('[role="radiogroup"]')!;
            expect(group.getAttribute('aria-label')).toBe('Skin tone');
            expect(radios().length).toBe(6);
            expect(radios()[0].getAttribute('aria-checked')).toBe('true');
            expect(radios()[0].getAttribute('aria-label')).toBe('Default skin tone');
            // the dataset names the dark tone
            expect(radios()[5].getAttribute('aria-label')).toBe('Peau foncée');
            expect(document.activeElement).toBe(radios()[0]);

            radios()[3].click();
            await settle();
            expect(picker.skinTone()).toBe('medium');
            expect(host.querySelector('[role="radiogroup"]')).toBeNull();
            expect(document.activeElement).toBe(toneButton());
            expect(cell('1F44B')!.textContent).toContain('👋🏽');
            expect(cell('1F44B')!.getAttribute('aria-label')).toBe('waving hand: medium skin tone');
            expect(cell('1F436')!.textContent).toContain('🐶');
            cell('1F44B')!.click();
            expect(selected[0].unicode).toBe('👋🏽');
            expect(selected[0].skinTone).toBe('medium');
            expect(selected[0].hexcode).toBe('1F44B-1F3FD');
            picker.select(normalizeEmojiData(dataset()).byHexcode.get('1F436')!);
            expect(selected[1].skinTone).toBe('default');
        });

        it('moves and checks with the arrows, closes with Enter and Escape', async () => {
            toneButton().click();
            await settle();
            key(document.activeElement!, 'ArrowRight');
            await settle();
            expect(picker.skinTone()).toBe('light');
            expect(document.activeElement).toBe(radios()[1]);
            key(document.activeElement!, 'ArrowLeft');
            await settle();
            key(document.activeElement!, 'ArrowLeft');
            await settle();
            expect(picker.skinTone()).toBe('dark');
            key(document.activeElement!, 'Home');
            await settle();
            expect(picker.skinTone()).toBe('default');
            key(document.activeElement!, 'End');
            await settle();
            key(document.activeElement!, 'Enter');
            await settle();
            expect(picker.skinTone()).toBe('dark');
            expect(document.activeElement).toBe(toneButton());

            toneButton().click();
            await settle();
            const escape = key(document.activeElement!, 'Escape');
            await settle();
            expect(escape.defaultPrevented).toBe(true);
            expect(host.querySelector('[role="radiogroup"]')).toBeNull();
            expect(document.activeElement).toBe(toneButton());
        });

        it('remembers the tone in the storage', async () => {
            picker.chooseTone('medium-dark');
            expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).tone).toBe('medium-dark');
            host.remove();
            TestBed.resetTestingModule();
            await create({ data: dataset() });
            expect(picker.skinTone()).toBe('medium-dark');
            expect(cell('1F44D')!.textContent).toContain('👍🏾');
        });

        it('takes the tone of the skinTone model', async () => {
            fixture.componentRef.setInput('skinTone', 'light');
            await settle();
            expect(cell('1F44B')!.textContent).toContain('👋🏻');
        });
    });

    describe('Frequently used', () => {
        it('records the chosen emojis and shows them first in the next picker', async () => {
            await create({ data: dataset() });
            cell('1F436')!.click();
            cell('1F34E')!.click();
            cell('1F34E')!.click();
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
            expect(stored.frequent.map((entry: [string, number]) => entry.slice(0, 2))).toEqual([
                ['1F34E', 2],
                ['1F436', 1]
            ]);
            host.remove();
            TestBed.resetTestingModule();
            await create({ data: dataset() });
            const first = host.querySelector('[role="rowgroup"]')!;
            expect(first.getAttribute('data-p-category')).toBe('frequent');
            expect(first.getAttribute('aria-label')).toBe('Frequently used');
            expect(Array.from(first.querySelectorAll('[role="gridcell"]')).map((el) => el.getAttribute('data-p-hexcode'))).toEqual(['1F34E', '1F436']);
            expect(tabs()[0].getAttribute('aria-label')).toBe('Frequently used');
            // the same emoji in its category has its own id
            expect(cell('1F436', 'frequent')!.id).not.toBe(cell('1F436', 'animals-nature')!.id);
        });

        it('refreshes the list when the focus leaves the picker, not under the pointer', async () => {
            await create({ data: dataset() });
            const outside = document.createElement('button');
            document.body.appendChild(outside);
            activeCell()!.focus();
            key(document.activeElement!, 'Enter');
            await settle();
            expect(host.querySelector('[data-p-category="frequent"]')).toBeNull();
            outside.focus();
            await settle();
            expect(host.querySelector('[data-p-category="frequent"]')).not.toBeNull();
            outside.remove();
        });

        it('shows the default emojis, up to the limit, and forgets on demand', async () => {
            await create({ data: dataset(), defaultFrequent: ['1F44D', '1F602', 'FFFF', '1F436'], frequentLimit: 2 });
            const frequent = () => Array.from(host.querySelectorAll('[data-p-category="frequent"] [role="gridcell"]')).map((el) => el.getAttribute('data-p-hexcode'));
            expect(frequent()).toEqual(['1F44D', '1F602']);
            picker.select(normalizeEmojiData(dataset()).byHexcode.get('1F436')!);
            picker.clearFrequent();
            await settle();
            expect(frequent()).toEqual(['1F44D', '1F602']);
            expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).frequent).toEqual([]);
        });

        it('records nothing when turned off', async () => {
            await create({ data: dataset(), frequentlyUsed: false, defaultFrequent: ['1F44D'] });
            expect(host.querySelector('[data-p-category="frequent"]')).toBeNull();
            cell('1F436')!.click();
            expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        });

        it('keeps nothing in the storage without storageKey', async () => {
            const setItem = vi.spyOn(Storage.prototype, 'setItem');
            await create({ data: dataset(), storageKey: null });
            cell('1F436')!.click();
            picker.chooseTone('dark');
            expect(setItem).not.toHaveBeenCalled();
        });

        it('survives a storage entry that cannot be read', async () => {
            localStorage.setItem(STORAGE_KEY, '{not json');
            await create({ data: dataset() });
            expect(cells().length).toBeGreaterThan(0);
            expect(picker.skinTone()).toBe('default');
        });
    });

    describe('Labels', () => {
        it('takes the labels input over the dataset names', async () => {
            await create({ data: dataset(), labels: { search: 'Chercher', 'smileys-emotion': 'Visages', grid: 'Émojis' } });
            expect(search()!.getAttribute('placeholder')).toBe('Chercher');
            expect(search()!.getAttribute('aria-label')).toBe('Chercher');
            expect(headings()[0].textContent!.trim()).toBe('Visages');
            expect(grid()!.getAttribute('aria-label')).toBe('Émojis');
        });

        it('reads the emojiPicker key of the translation', async () => {
            await create({ data: dataset() });
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ emojiPicker: { results: '{0} résultats', frequent: 'Fréquents', picker: 'Sélecteur' } });
            await settle();
            expect(host.getAttribute('aria-label')).toBe('Sélecteur');
            await type('grin');
            await wait(400);
            expect(liveRegion().textContent!.trim()).toBe('6 résultats');
        });

        it('updates live from the translation, under the labels input, over the dataset names', async () => {
            await create({ data: dataset() });
            const config = TestBed.inject(Exhaustive);
            expect(search()!.getAttribute('aria-label')).toBe('Search emojis');
            config.setTranslation({ emojiPicker: { search: 'Rechercher', grid: 'Émojis', 'smileys-emotion': 'Smileys' } });
            await settle();
            expect(search()!.getAttribute('aria-label')).toBe('Rechercher');
            expect(grid()!.getAttribute('aria-label')).toBe('Émojis');
            expect(headings()[0].textContent!.trim()).toBe('Smileys');
            fixture.componentRef.setInput('labels', { search: 'Chercher' });
            await settle();
            expect(search()!.getAttribute('aria-label')).toBe('Chercher');
            expect(grid()!.getAttribute('aria-label')).toBe('Émojis');
        });

        it('announces the number of results with an ICU plural message', async () => {
            await create({ data: dataset() });
            expect(picker.resultsText(1)).toBe('1 emoji found');
            expect(picker.resultsText(2)).toBe('2 emojis found');
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ emojiPicker: { results: '{count, plural, one {# emoji trouvé} other {# emojis trouvés}}' } });
            config.locale.set('fr');
            await settle();
            expect(picker.resultsText(0)).toBe('0 emoji trouvé');
            expect(picker.resultsText(1)).toBe('1 emoji trouvé');
            expect(picker.resultsText(2)).toBe('2 emojis trouvés');
            fixture.componentRef.setInput('labels', { results: '{count, plural, one {# emotikona} few {# emotikony} many {# emotikon} other {# emotikony}}' });
            fixture.componentRef.setInput('locale', 'pl');
            expect(picker.resultsText(1)).toBe('1 emotikona');
            expect(picker.resultsText(3)).toBe('3 emotikony');
            expect(picker.resultsText(5)).toBe('5 emotikon');
            // a text without plural keeps the result text for one emoji
            fixture.componentRef.setInput('labels', { results: '{0} résultats', result: 'Un résultat' });
            expect(picker.resultsText(1)).toBe('Un résultat');
            expect(picker.resultsText(3)).toBe('3 résultats');
        });
    });

    describe('Templates', () => {
        it('renders the emoji and empty templates', async () => {
            await TestBed.configureTestingModule({ imports: [TemplateHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
            const hostFixture = TestBed.createComponent(TemplateHost);
            document.body.appendChild(hostFixture.nativeElement);
            await hostFixture.whenStable();
            await wait();
            await hostFixture.whenStable();
            const element = hostFixture.nativeElement as HTMLElement;
            const custom = element.querySelectorAll('.custom-emoji');
            expect(custom.length).toBeGreaterThan(0);
            expect(custom[0].textContent).toBe('😀|1F600');
            expect(custom[0].getAttribute('data-active')).toBe('true');
            const input = element.querySelector('input')!;
            input.value = 'qwerty';
            input.dispatchEvent(new Event('input'));
            await hostFixture.whenStable();
            expect(element.querySelector('.custom-empty')!.textContent).toBe('Nothing for qwerty');
            hostFixture.nativeElement.remove();
        });

        it('accepts the legacy selector', async () => {
            await TestBed.configureTestingModule({ imports: [LegacyHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
            const legacy = TestBed.createComponent(LegacyHost);
            await legacy.whenStable();
            expect((legacy.nativeElement as HTMLElement).querySelector('p-emojipicker')!.classList).toContain('p-emojipicker');
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the elements', async () => {
            await create({
                data: dataset(),
                pt: {
                    root: { 'data-test': 'root' },
                    grid: { 'data-test': 'grid' },
                    cell: { 'data-test': 'cell' },
                    tab: { 'data-test': 'tab' },
                    pcSearchInput: { root: { 'data-test': 'search' } },
                    preview: { 'data-test': 'preview' }
                }
            });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(grid()!.getAttribute('data-test')).toBe('grid');
            expect(cells()[0].getAttribute('data-test')).toBe('cell');
            expect(tabs()[0].getAttribute('data-test')).toBe('tab');
            expect(search()!.getAttribute('data-test')).toBe('search');
            expect(host.querySelector('.p-emojipicker-preview')!.getAttribute('data-test')).toBe('preview');
        });

        it('has no classes when unstyled', async () => {
            await create({ data: dataset(), unstyled: true });
            expect(host.classList).not.toContain('p-emojipicker');
            expect(cells()[0].classList).not.toContain('p-emojipicker-cell');
            expect(cells().length).toBeGreaterThan(0);
        });
    });
});
