import { Component, input, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FilterService } from '@exhaustive-ui/core/api';
import { DEFAULT_KEY_NAMES, Exhaustive, formatMessage, injectFileSizeLocale, injectFormatLocale, injectKeyNames, injectLabels, injectLocale, injectTextMatcher, injectTranslation, keyName, provideExhaustive } from '@exhaustive-ui/core/config';

interface DemoLabels {
    title: string;
    close: string;
}

const DEMO_DEFAULTS: DemoLabels = { title: 'Title', close: 'Close' };

@Component({ selector: 'demo-labelled', template: '{{ texts().title }} / {{ texts().close }} / {{ locale() }}' })
class DemoLabelled {
    readonly labels = input<Partial<DemoLabels>>();
    readonly ownLocale = input<string>();
    readonly texts = injectLabels('cookieConsent', DEMO_DEFAULTS, this.labels);
    readonly locale = injectLocale(this.ownLocale);
}

describe('i18n', () => {
    describe('formatMessage', () => {
        it('fills positional and named placeholders', () => {
            expect(formatMessage('{0} of {1}', [3, 10])).toBe('3 of 10');
            expect(formatMessage('Page {page} of {total}', { page: 2, total: 5 })).toBe('Page 2 of 5');
        });

        it('keeps a placeholder without value, and returns an empty text for no message', () => {
            expect(formatMessage('Hello {name}', {})).toBe('Hello {name}');
            expect(formatMessage(undefined)).toBe('');
        });

        it('chooses the plural branch with the rules of the locale', () => {
            const message = '{count, plural, =0 {No file} one {# file} other {# files}}';
            expect(formatMessage(message, { count: 0 })).toBe('No file');
            expect(formatMessage(message, { count: 1 })).toBe('1 file');
            expect(formatMessage(message, { count: 2 })).toBe('2 files');
            expect(formatMessage(message, { count: 1200 }, 'en')).toBe('1,200 files');

            // French: 0 and 1 are singular
            const french = '{count, plural, one {# fichier} other {# fichiers}}';
            expect(formatMessage(french, { count: 0 }, 'fr')).toBe('0 fichier');
            expect(formatMessage(french, { count: 1 }, 'fr')).toBe('1 fichier');
            expect(formatMessage(french, { count: 2 }, 'fr')).toBe('2 fichiers');

            // Polish: few and many
            const polish = '{count, plural, one {# plik} few {# pliki} many {# plików} other {# pliku}}';
            expect(formatMessage(polish, { count: 1 }, 'pl')).toBe('1 plik');
            expect(formatMessage(polish, { count: 3 }, 'pl')).toBe('3 pliki');
            expect(formatMessage(polish, { count: 5 }, 'pl')).toBe('5 plików');
        });

        it('supports offsets, ordinals, select, numbers and nesting', () => {
            expect(formatMessage('{count, plural, offset:1 =0 {nobody} =1 {{name}} one {{name} and # other} other {{name} and # others}}', { count: 3, name: 'Ada' })).toBe('Ada and 2 others');
            expect(formatMessage('{rank, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}', { rank: 22 })).toBe('22nd');
            expect(formatMessage('{kind, select, folder {Folder {name}} other {File {name}}}', { kind: 'folder', name: 'docs' })).toBe('Folder docs');
            expect(formatMessage('{kind, select, folder {Folder} other {File}}', { kind: 'pdf' })).toBe('File');
            expect(formatMessage('{size, number} bytes', { size: 1234567 }, 'de')).toBe('1.234.567 bytes');
        });

        it('falls back to English plural rules for an unknown locale', () => {
            expect(formatMessage('{count, plural, one {# item} other {# items}}', { count: 1 }, 'not a locale!')).toBe('1 item');
        });
    });

    describe('translation', () => {
        beforeEach(() => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
        });

        it('merges nested sections key by key', () => {
            const config = TestBed.inject(Exhaustive);
            const closeBefore = config.translation.aria?.close;
            config.setTranslation({ aria: { star: 'Étoile' } });
            expect(config.translation.aria?.star).toBe('Étoile');
            expect(config.translation.aria?.close).toBe(closeBefore);
            expect(config.translation.startsWith).toBe('Starts with');
        });

        it('replaces arrays and skips undefined values', () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ dayNamesMin: ['D', 'L', 'M', 'M', 'J', 'V', 'S'], clear: undefined });
            expect(config.translation.dayNamesMin).toEqual(['D', 'L', 'M', 'M', 'J', 'V', 'S']);
            expect(config.translation.clear).toBe('Clear');
        });

        it('exposes the translation as a signal', () => {
            const translation = TestBed.runInInjectionContext(() => injectTranslation());
            expect(translation().apply).toBe('Apply');
            TestBed.inject(Exhaustive).setTranslation({ apply: 'Appliquer' });
            expect(translation().apply).toBe('Appliquer');
        });
    });

    describe('injectLabels and injectLocale', () => {
        function create(providers: unknown[] = []) {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
            const fixture = TestBed.createComponent(DemoLabelled);
            fixture.detectChanges();
            return fixture;
        }

        it('uses the English defaults and the LOCALE_ID', () => {
            const fixture = create([{ provide: LOCALE_ID, useValue: 'de-DE' }]);
            expect(fixture.nativeElement.textContent).toBe('Title / Close / de-DE');
        });

        it('uses the translation of the application, then the labels input, and follows changes', async () => {
            const fixture = create();
            TestBed.inject(Exhaustive).setTranslation({ cookieConsent: { title: 'Titre' } } as never);
            await fixture.whenStable();
            expect(fixture.nativeElement.textContent).toContain('Titre / Close');

            fixture.componentRef.setInput('labels', { close: 'Fermer', title: undefined });
            await fixture.whenStable();
            expect(fixture.nativeElement.textContent).toContain('Titre / Fermer');
        });

        it('merges nested groups of texts key by key', () => {
            const texts = TestBed.runInInjectionContext(() => {
                TestBed.inject(Exhaustive).setTranslation({ filterBuilder: { operators: { and: 'ET' } } });
                return injectLabels<{ operators: { and: string; or: string }; title: string }>('filterBuilder', { operators: { and: 'AND', or: 'OR' }, title: 'Filters' }, () => ({ title: 'Filtres', operators: { or: undefined } }));
            });
            expect(texts()).toEqual({ operators: { and: 'ET', or: 'OR' }, title: 'Filtres' });
        });

        it('takes the locale of provideExhaustive, then the own locale', async () => {
            const fixture = create([provideExhaustive({ locale: 'fr-FR' })]);
            await fixture.whenStable();
            expect(fixture.nativeElement.textContent).toContain('/ fr-FR');

            fixture.componentRef.setInput('ownLocale', 'ja-JP');
            await fixture.whenStable();
            expect(fixture.nativeElement.textContent).toContain('/ ja-JP');
        });
    });

    describe('matching and file sizes', () => {
        it('matches with the locale, accents counting unless filterIgnoreAccents is set', () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), { provide: LOCALE_ID, useValue: 'tr' }] });
            const matcher = TestBed.runInInjectionContext(() => injectTextMatcher());
            expect(matcher().locale).toBe('tr');
            expect(matcher().startsWith('Irmak', 'ır')).toBe(true);
            expect(matcher().startsWith('Éclair', 'ec')).toBe(false);

            TestBed.inject(Exhaustive).setConfig({ filterIgnoreAccents: true });
            expect(matcher().startsWith('Éclair', 'ec')).toBe(true);
            expect(TestBed.inject(FilterService).ignoreAccents()).toBe(true);
        });

        it('makes FilterService ignore every accent, with the case rules of the locale', () => {
            const service = TestBed.inject(FilterService);
            // The historical folding only knows the Latin-1 and Latin Extended-A letters
            expect(service.filters['contains']('Tiếng Việt', 'tieng', 'vi')).toBe(false);
            expect(service.filters['contains']('Éléphant', 'ele', 'fr')).toBe(true);

            TestBed.inject(Exhaustive).setConfig({ filterIgnoreAccents: true });
            expect(service.filters['contains']('Tiếng Việt', 'tieng', 'vi')).toBe(true);
            expect(service.filters['startsWith']('Éléphant', 'ele', 'fr')).toBe(true);
            expect(service.filters['endsWith']('Straße', 'SSE', 'de')).toBe(true);
            expect(service.filters['equals']('Café', 'cafe', 'fr')).toBe(true);
            expect(service.filters['notEquals']('Café', 'cafe', 'fr')).toBe(false);
            expect(service.filters['notContains']('Café', 'fé', 'fr')).toBe(false);
            expect(service.filters['startsWith']('Irmak', 'ir', 'tr')).toBe(false);
            expect(service.filter([{ name: 'Élodie' }, { name: 'Marc' }], ['name'], 'elo', 'startsWith', 'fr')).toEqual([{ name: 'Élodie' }]);
        });

        it('resolves the format locale from the own locale, then the configuration, never LOCALE_ID', () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), { provide: LOCALE_ID, useValue: 'de' }] });
            const own = signal<string | undefined>(undefined);
            const locale = TestBed.runInInjectionContext(() => injectFormatLocale(own));
            expect(locale()).toBeUndefined();
            TestBed.inject(Exhaustive).locale.set('fr-FR');
            expect(locale()).toBe('fr-FR');
            own.set('ja-JP');
            expect(locale()).toBe('ja-JP');
        });

        it('formats file sizes with Intl unless the locale is English or the application set fileSizeTypes', () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'fr-FR' })] });
            const own = signal<string | undefined>(undefined);
            const locale = TestBed.runInInjectionContext(() => injectFileSizeLocale(own));
            expect(locale()).toBe('fr-FR');
            own.set('en-GB');
            expect(locale()).toBeNull();
            own.set('de');
            TestBed.inject(Exhaustive).setTranslation({ fileSizeTypes: ['o', 'Ko', 'Mo'] });
            expect(locale()).toBeNull();
        });
    });

    describe('key names', () => {
        beforeEach(() => TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }));

        it('names the keys of shortcuts and of keyboard events, case ignored, and leaves the others', () => {
            expect(keyName('ctrl', DEFAULT_KEY_NAMES)).toBe('Ctrl');
            expect(keyName('Control', DEFAULT_KEY_NAMES)).toBe('Ctrl');
            expect(keyName('Escape', DEFAULT_KEY_NAMES)).toBe('Esc');
            expect(keyName(' ', DEFAULT_KEY_NAMES)).toBe('Space');
            expect(keyName('ArrowUp', DEFAULT_KEY_NAMES)).toBe('↑');
            expect(keyName('pageDown', DEFAULT_KEY_NAMES)).toBe('Page Down');
            expect(keyName('k', DEFAULT_KEY_NAMES)).toBeUndefined();
        });

        it('takes the keyNames group of the translation, then English', () => {
            const names = TestBed.runInInjectionContext(() => {
                TestBed.inject(Exhaustive).setTranslation({ keyNames: { ctrl: 'Strg', space: 'Leertaste' } });
                return injectKeyNames();
            });
            expect(keyName('ctrl', names())).toBe('Strg');
            expect(keyName('space', names())).toBe('Leertaste');
            expect(keyName('shift', names())).toBe('Shift');
        });
    });
});
