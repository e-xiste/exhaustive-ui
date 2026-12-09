import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { DiffInlineMode, DiffViewerHighlighter, DiffViewerHunkEvent, DiffViewerLabels, DiffViewerPassThrough, DiffViewerView } from '@exhaustive-ui/core/types/diffviewer';
import { DIFF_VIEWER_DEFAULT_LABELS, DiffViewer, splitHighlightedLines } from './diffviewer';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';

const flush = () => new Promise((resolve) => setTimeout(resolve));

@Component({
    standalone: true,
    imports: [DiffViewer],
    template: `
        <p-diff-viewer
            [oldValue]="oldValue()"
            [newValue]="newValue()"
            [oldTitle]="oldTitle()"
            [newTitle]="newTitle()"
            [view]="view()"
            [lineNumbers]="lineNumbers()"
            [collapseUnchanged]="collapse()"
            [contextLines]="context()"
            [expandStep]="expandStep()"
            [ignoreWhitespace]="ignoreWhitespace()"
            [ignoreCase]="ignoreCase()"
            [inlineDiff]="inline()"
            [json]="json()"
            [language]="language()"
            [highlighter]="highlighter()"
            [review]="review()"
            [showHeader]="showHeader()"
            [wrapLines]="wrap()"
            [scrollHeight]="scrollHeight()"
            [virtualScrollThreshold]="threshold()"
            [keyboardShortcuts]="shortcuts()"
            [labels]="labels()"
            [pt]="pt()"
            [unstyled]="unstyled()"
            (hunkAccept)="accepted.push($event)"
            (hunkReject)="rejected.push($event)"
            (resultChange)="results.push($event)"
        />
    `
})
class TestHost {
    oldValue = signal<string | null>('a\nb\nc');
    newValue = signal<string | null>('a\nB\nc');
    oldTitle = signal<string | undefined>(undefined);
    newTitle = signal<string | undefined>(undefined);
    view = signal<DiffViewerView>('split');
    lineNumbers = signal(true);
    collapse = signal(true);
    context = signal(3);
    expandStep = signal(20);
    ignoreWhitespace = signal(false);
    ignoreCase = signal(false);
    inline = signal<DiffInlineMode>('word');
    json = signal(false);
    language = signal<string | undefined>(undefined);
    highlighter = signal<DiffViewerHighlighter | undefined>(undefined);
    review = signal(false);
    showHeader = signal(true);
    wrap = signal(false);
    scrollHeight = signal<string | undefined>(undefined);
    threshold = signal(300);
    shortcuts = signal(true);
    labels = signal<Partial<DiffViewerLabels> | undefined>(undefined);
    pt = signal<DiffViewerPassThrough | undefined>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    accepted: DiffViewerHunkEvent[] = [];
    rejected: DiffViewerHunkEvent[] = [];
    results: string[] = [];
}

const lines = (count: number, prefix = 'line') => Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`);

describe('DiffViewer', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;
    let viewer: DiffViewer;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };
    const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector(selector) as T | null;
    const qa = <T extends Element = HTMLElement>(selector: string) => Array.from(el.querySelectorAll(selector)) as T[];
    const key = (key: string, init: KeyboardEventInit = {}, target: Element = q('.p-diffviewer-viewport')!) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        return event;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(TestHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement.querySelector('p-diff-viewer');
        await render();
        viewer = fixture.debugElement.children[0].componentInstance as DiffViewer;
    });

    afterEach(() => fixture.destroy());

    describe('Rendering', () => {
        it('should render with both selectors', async () => {
            expect(el.classList).toContain('p-diffviewer');
            expect(el.classList).toContain('p-diffviewer-split');
            expect(viewer).toBeInstanceOf(DiffViewer);
        });

        it('should render the split view with side by side cells', () => {
            const rows = qa('tbody tr.p-diffviewer-row');
            expect(rows.length).toBe(3);
            const modified = rows[1];
            expect(modified.classList).toContain('p-diffviewer-row-modified');
            const codes = modified.querySelectorAll('.p-diffviewer-code');
            expect(codes[0].textContent).toBe('b');
            expect(codes[1].textContent).toBe('B');
            expect(codes[0].classList).toContain('p-diffviewer-code-removed');
            expect(codes[1].classList).toContain('p-diffviewer-code-added');
            const numbers = Array.from(modified.querySelectorAll('.p-diffviewer-line-number')).map((cell) => cell.textContent?.trim());
            expect(numbers).toEqual(['2', '2']);
        });

        it('should render column headers with default and custom titles', async () => {
            expect(qa('th.p-diffviewer-column-header').map((th) => th.textContent?.trim())).toEqual(['Original', 'Modified']);
            host.oldTitle.set('a.ts');
            host.newTitle.set('b.ts');
            await render();
            expect(qa('th.p-diffviewer-column-header').map((th) => th.textContent?.trim())).toEqual(['a.ts', 'b.ts']);
            expect(q('.p-diffviewer-viewport')!.getAttribute('aria-label')).toBe('Changes between a.ts and b.ts');
        });

        it('should render the unified view with removed lines before added ones', async () => {
            host.oldValue.set('x\n1\n2\ny');
            host.newValue.set('x\n3\n4\ny');
            host.view.set('unified');
            await render();
            expect(el.classList).toContain('p-diffviewer-unified');
            expect(q('thead')).toBeNull();
            const rows = qa('tbody tr.p-diffviewer-row');
            expect(rows.map((row) => row.className.match(/p-diffviewer-row-(\w+)/)![1])).toEqual(['equal', 'removed', 'removed', 'added', 'added', 'equal']);
            expect(rows[1].querySelectorAll('.p-diffviewer-line-number')[0].textContent).toBe('2');
            expect(rows[1].querySelectorAll('.p-diffviewer-line-number')[1].textContent).toBe('');
            expect(rows[3].querySelectorAll('.p-diffviewer-line-number')[1].textContent).toBe('2');
            expect(q('.p-diffviewer-titles')!.textContent).toContain('Original');
        });

        it('should leave an empty cell for an unpaired line in split view', async () => {
            host.oldValue.set('a\nc');
            host.newValue.set('a\nb\nc');
            await render();
            const row = qa('tbody tr.p-diffviewer-row')[1];
            expect(row.classList).toContain('p-diffviewer-row-added');
            const empty = row.querySelector('.p-diffviewer-empty-cell')!;
            expect(empty.getAttribute('colspan')).toBe('3');
        });

        it('should hide the line numbers', async () => {
            host.lineNumbers.set(false);
            await render();
            expect(q('.p-diffviewer-line-number')).toBeNull();
            expect(qa('col').length).toBe(4);
        });

        it('should hide the header', async () => {
            expect(q('.p-diffviewer-header')).not.toBeNull();
            host.showHeader.set(false);
            await render();
            expect(q('.p-diffviewer-header')).toBeNull();
        });

        it('should show a message when the texts are identical', async () => {
            host.newValue.set('a\nb\nc');
            await render();
            expect(q('.p-diffviewer-empty')!.textContent).toContain('No differences');
            expect(q('.p-diffviewer-change-count')!.textContent).toContain('0 changes');
            expect(qa<HTMLButtonElement>('.p-diffviewer-header-button').every((button) => button.disabled)).toBe(true);
        });

        it('should handle null and empty values', async () => {
            host.oldValue.set(null);
            host.newValue.set(null);
            await render();
            expect(qa('tbody tr.p-diffviewer-row').length).toBe(0);
            host.newValue.set('new');
            await render();
            expect(viewer.stats()).toEqual({ added: 1, removed: 0, changes: 1 });
        });

        it('should wrap lines', async () => {
            host.wrap.set(true);
            await render();
            expect(el.classList).toContain('p-diffviewer-wrap');
        });
    });

    describe('Stats', () => {
        it('should expose and show the added and removed counts', async () => {
            host.oldValue.set('a\nb\nc\nd');
            host.newValue.set('a\nB\nc\nd\ne\nf');
            await render();
            expect(viewer.stats()).toEqual({ added: 3, removed: 1, changes: 2 });
            expect(q('.p-diffviewer-stats-added')!.textContent).toBe('+3');
            expect(q('.p-diffviewer-stats-removed')!.textContent).toBe('−1');
            expect(q('.p-diffviewer-stats .p-hidden-accessible')!.textContent).toBe('Lines added: 3, lines removed: 1');
            expect(q('.p-diffviewer-change-count')!.textContent).toBe('2 changes');
        });

        it('should use the singular label for one change', () => {
            expect(q('.p-diffviewer-change-count')!.textContent).toBe('1 change');
        });
    });

    describe('Inline diff', () => {
        it('should highlight the changed words of a modified line', async () => {
            host.oldValue.set('const total = sum(a);');
            host.newValue.set('const total = sum(a, 0);');
            await render();
            const added = qa('.p-diffviewer-inline-added');
            expect(added.map((span) => span.textContent)).toEqual([', 0']);
            expect(q('.p-diffviewer-inline-removed')).toBeNull();
        });

        it('should highlight characters', async () => {
            host.oldValue.set('color');
            host.newValue.set('colour');
            host.inline.set('char');
            await render();
            expect(qa('.p-diffviewer-inline-added').map((span) => span.textContent)).toEqual(['u']);
        });

        it('should turn the inline diff off', async () => {
            host.oldValue.set('color');
            host.newValue.set('colour');
            host.inline.set('none');
            await render();
            expect(q('.p-diffviewer-inline')).toBeNull();
            expect(qa('.p-diffviewer-code-added')[0].textContent).toBe('colour');
        });
    });

    describe('Options', () => {
        it('should ignore whitespace', async () => {
            host.oldValue.set('if (a) {\n  return 1;\n}');
            host.newValue.set('if (a) {\n    return   1;\n}');
            await render();
            expect(viewer.stats().changes).toBe(1);
            host.ignoreWhitespace.set(true);
            host.collapse.set(false);
            await render();
            expect(viewer.stats().changes).toBe(0);
            // each side shows its own text
            const codes = qa('tbody tr')[1].querySelectorAll('.p-diffviewer-code');
            expect(codes[0].textContent).toBe('  return 1;');
            expect(codes[1].textContent).toBe('    return   1;');
        });

        it('should ignore case', async () => {
            host.oldValue.set('SELECT * FROM t');
            host.newValue.set('select * from t');
            host.ignoreCase.set(true);
            await render();
            expect(viewer.stats().changes).toBe(0);
        });

        it('should compare JSON documents by content', async () => {
            host.oldValue.set('{"b":1,"a":2}');
            host.newValue.set('{\n  "a": 2,\n  "b": 1\n}');
            host.json.set(true);
            await render();
            expect(viewer.stats().changes).toBe(0);
            host.newValue.set('{"a":3,"b":1}');
            await render();
            expect(viewer.stats()).toEqual({ added: 1, removed: 1, changes: 1 });
            expect(qa('.p-diffviewer-code-added')[0].textContent).toBe('  "a": 3,');
        });

        it('should compare invalid JSON as text', async () => {
            host.oldValue.set('{"a":1}');
            host.newValue.set('{oops');
            host.json.set(true);
            await render();
            expect(viewer.diff().newLines).toEqual(['{oops']);
        });
    });

    describe('Collapsed regions', () => {
        beforeEach(async () => {
            const base = lines(100);
            const changed = [...base];
            changed[49] = 'line 50 changed';
            host.oldValue.set(base.join('\n'));
            host.newValue.set(changed.join('\n'));
            await render();
        });

        it('should keep the context lines around a change and collapse the rest', () => {
            const gaps = qa('tr.p-diffviewer-gap');
            expect(gaps.length).toBe(2);
            expect(gaps[0].textContent).toContain('Show 46 unchanged lines');
            expect(gaps[1].textContent).toContain('Show 47 unchanged lines');
            expect(qa('tr.p-diffviewer-row').length).toBe(7);
        });

        it('should follow contextLines', async () => {
            host.context.set(0);
            await render();
            expect(qa('tr.p-diffviewer-row').length).toBe(1);
            host.context.set(10);
            await render();
            expect(qa('tr.p-diffviewer-row').length).toBe(21);
        });

        it('should show everything when collapseUnchanged is false', async () => {
            host.collapse.set(false);
            await render();
            expect(q('tr.p-diffviewer-gap')).toBeNull();
            expect(qa('tr.p-diffviewer-row').length).toBe(100);
        });

        it('should expand a region by steps at the top and at the bottom', async () => {
            const [top, , bottom] = qa<HTMLButtonElement>('tr.p-diffviewer-gap')[0].querySelectorAll('button');
            expect(top.getAttribute('aria-label')).toBe('Show 20 more lines at the top');
            top.click();
            await render();
            expect(qa('tr.p-diffviewer-row').length).toBe(27);
            expect(qa('tr.p-diffviewer-row')[0].querySelector('.p-diffviewer-code')!.textContent).toBe('line 1');
            expect(qa('tr.p-diffviewer-gap')[0].textContent).toContain('Show 26 unchanged lines');
            (qa<HTMLButtonElement>('tr.p-diffviewer-gap')[0].querySelectorAll('button')[2] ?? bottom).click();
            await render();
            expect(qa('tr.p-diffviewer-gap')[0].textContent).toContain('Show 6 unchanged lines');
            expect(q('[aria-live="polite"]')!.textContent).toContain('20 lines shown');
        });

        it('should expand a whole region and move the focus to the viewport', async () => {
            qa<HTMLButtonElement>('tr.p-diffviewer-gap')[0].querySelectorAll('button')[1].click();
            await render();
            expect(qa('tr.p-diffviewer-gap').length).toBe(1);
            expect(document.activeElement).toBe(q('.p-diffviewer-viewport'));
            expect(q('[aria-live="polite"]')!.textContent).toContain('46 lines shown');
        });

        it('should expand and collapse everything with methods', async () => {
            viewer.expandAll();
            await render();
            expect(q('tr.p-diffviewer-gap')).toBeNull();
            expect(qa('tr.p-diffviewer-row').length).toBe(100);
            viewer.collapseAll();
            await render();
            expect(qa('tr.p-diffviewer-gap').length).toBe(2);
        });

        it('should not offer step buttons for small regions', async () => {
            host.expandStep.set(100);
            await render();
            expect(qa('tr.p-diffviewer-gap')[0].querySelectorAll('button').length).toBe(1);
        });

        it('should collapse identical texts into one region', async () => {
            host.newValue.set(host.oldValue());
            await render();
            expect(qa('tr.p-diffviewer-gap').length).toBe(1);
            expect(q('tr.p-diffviewer-gap')!.textContent).toContain('Show 100 unchanged lines');
        });
    });

    describe('Navigation', () => {
        beforeEach(async () => {
            const base = lines(60);
            const changed = [...base];
            changed[9] = 'ten';
            changed[29] = 'thirty';
            changed[49] = 'fifty';
            host.oldValue.set(base.join('\n'));
            host.newValue.set(changed.join('\n'));
            await render();
        });

        it('should move between changes with the buttons and announce them', async () => {
            const [previous, next] = qa<HTMLButtonElement>('.p-diffviewer-header-button');
            expect(next.getAttribute('aria-label')).toBe('Next change');
            next.click();
            await render();
            expect(viewer.currentHunk()).toBe(0);
            expect(document.activeElement).toBe(q('[data-hunk-start="0"]'));
            expect(q('[aria-live="polite"]')!.textContent).toContain('Change 1 of 3: 1 added, 1 removed');
            next.click();
            await render();
            expect(document.activeElement).toBe(q('[data-hunk-start="1"]'));
            expect(q('[data-hunk-start="1"]')!.classList).toContain('p-diffviewer-row-current');
            previous.click();
            await render();
            expect(viewer.currentHunk()).toBe(0);
        });

        it('should move with N, P, F7 and Shift F7', async () => {
            key('n');
            await render();
            expect(viewer.currentHunk()).toBe(0);
            key('F7');
            await render();
            expect(viewer.currentHunk()).toBe(1);
            key('N');
            key('n');
            await render();
            expect(viewer.currentHunk()).toBe(2);
            key('p');
            await render();
            expect(viewer.currentHunk()).toBe(1);
            key('F7', { shiftKey: true });
            await render();
            expect(viewer.currentHunk()).toBe(0);
            key('P');
            await render();
            expect(viewer.currentHunk()).toBe(0);
        });

        it('should prevent the default action of handled keys only', () => {
            expect(key('n').defaultPrevented).toBe(true);
            expect(key('x').defaultPrevented).toBe(false);
            expect(key('n', { ctrlKey: true }).defaultPrevented).toBe(false);
        });

        it('should ignore the shortcuts when they are turned off', async () => {
            host.shortcuts.set(false);
            await render();
            key('n');
            expect(viewer.currentHunk()).toBe(-1);
            expect(q('.p-diffviewer-viewport')!.hasAttribute('aria-describedby')).toBe(false);
        });

        it('should describe the shortcuts to screen readers', () => {
            const viewport = q('.p-diffviewer-viewport')!;
            const help = document.getElementById(viewport.getAttribute('aria-describedby')!)!;
            expect(help.textContent).toBe(DIFF_VIEWER_DEFAULT_LABELS.keyboardHelp);
        });

        it('should go to a change with goToHunk and ignore unknown ones', async () => {
            viewer.goToHunk(2);
            await render();
            expect(document.activeElement).toBe(q('[data-hunk-start="2"]'));
            viewer.goToHunk(9);
            expect(viewer.currentHunk()).toBe(2);
        });
    });

    describe('Review mode', () => {
        beforeEach(async () => {
            host.oldValue.set('a\nb\nc\nd\ne\nf\ng\nh\ni\nj\n');
            host.newValue.set('a\nB\nc\nd\ne\nf\ng\nh\ni\nJ\n');
            host.review.set(true);
            await render();
        });

        it('should render a header row with accept and reject buttons for each change', () => {
            const headers = qa('tr.p-diffviewer-hunk-header');
            expect(headers.length).toBe(2);
            expect(headers[0].textContent).toContain('Change 1 of 2');
            expect(headers[0].textContent).toContain('@@ -2,1 +2,1 @@');
            expect(headers[0].textContent).toContain('Pending');
            const group = headers[0].querySelector('[role="group"]')!;
            expect(group.getAttribute('aria-label')).toBe('Change 1 of 2');
            const buttons = group.querySelectorAll('button');
            expect(buttons[0].textContent!.trim()).toBe('Accept');
            expect(buttons[0].getAttribute('aria-pressed')).toBe('false');
            expect(el.classList).toContain('p-diffviewer-review');
        });

        it('should accept and reject changes and emit the merged text', async () => {
            const buttons = qa<HTMLButtonElement>('tr.p-diffviewer-hunk-header button');
            buttons[0].click();
            await render();
            expect(host.accepted.length).toBe(1);
            expect(host.accepted[0].index).toBe(0);
            expect(host.accepted[0].result).toBe('a\nB\nc\nd\ne\nf\ng\nh\ni\nj\n');
            expect(host.results.at(-1)).toBe('a\nB\nc\nd\ne\nf\ng\nh\ni\nj\n');
            expect(qa('tr.p-diffviewer-hunk-header')[0].textContent).toContain('Accepted');
            expect(qa('tr.p-diffviewer-hunk-header')[0].classList).toContain('p-diffviewer-hunk-accepted');
            expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
            expect(q('[aria-live="polite"]')!.textContent).toContain('Change 1 accepted');
            buttons[3].click();
            await render();
            expect(host.rejected[0].index).toBe(1);
            expect(viewer.result()).toBe('a\nB\nc\nd\ne\nf\ng\nh\ni\nj\n');
            expect(qa('tr.p-diffviewer-hunk-header')[1].textContent).toContain('Rejected');
        });

        it('should undo a decision when its button is pressed again', async () => {
            const accept = qa<HTMLButtonElement>('tr.p-diffviewer-hunk-header button')[0];
            accept.click();
            await render();
            accept.click();
            await render();
            expect(viewer.decisions().size).toBe(0);
            expect(host.results.at(-1)).toBe('a\nb\nc\nd\ne\nf\ng\nh\ni\nj\n');
            expect(accept.getAttribute('aria-pressed')).toBe('false');
        });

        it('should accept and reject everything from the header', async () => {
            const [acceptAll, rejectAll] = qa<HTMLButtonElement>('.p-diffviewer-header-button');
            expect(acceptAll.textContent!.trim()).toBe('Accept all');
            acceptAll.click();
            await render();
            expect(host.results.at(-1)).toBe('a\nB\nc\nd\ne\nf\ng\nh\ni\nJ\n');
            expect(host.accepted.length).toBe(2);
            rejectAll.click();
            await render();
            expect(host.results.at(-1)).toBe('a\nb\nc\nd\ne\nf\ng\nh\ni\nj\n');
        });

        it('should accept and reject the current change with A and R', async () => {
            key('a');
            expect(host.accepted.length).toBe(0);
            key('n');
            await render();
            expect(document.activeElement).toBe(qa('tr.p-diffviewer-hunk-header')[0]);
            key('a');
            await render();
            expect(viewer.decisionOf(0)).toBe('accepted');
            key('n');
            key('r');
            await render();
            expect(viewer.decisionOf(1)).toBe('rejected');
            const help = document.getElementById(q('.p-diffviewer-viewport')!.getAttribute('aria-describedby')!)!;
            expect(help.textContent).toBe(DIFF_VIEWER_DEFAULT_LABELS.keyboardHelpReview);
        });

        it('should ignore the shortcuts in a text field', async () => {
            const input = document.createElement('input');
            el.appendChild(input);
            key('n', {}, input);
            expect(viewer.currentHunk()).toBe(-1);
            input.remove();
        });

        it('should clear the decisions when the texts change', async () => {
            viewer.acceptHunk(0);
            expect(viewer.decisions().size).toBe(1);
            host.newValue.set('changed');
            await render();
            expect(viewer.decisions().size).toBe(0);
        });

        it('should reset the decisions with a method', () => {
            viewer.rejectHunk(1);
            viewer.resetDecisions();
            expect(viewer.decisions().size).toBe(0);
            expect(host.results.at(-1)).toBe(host.oldValue());
        });

        it('should not show review buttons outside review mode', async () => {
            host.review.set(false);
            await render();
            expect(q('tr.p-diffviewer-hunk-header')).toBeNull();
        });
    });

    describe('Accessibility', () => {
        it('should not convey changes by color only', async () => {
            const markers = qa('.p-diffviewer-marker');
            const removed = markers.find((cell) => cell.classList.contains('p-diffviewer-marker-removed'))!;
            const added = markers.find((cell) => cell.classList.contains('p-diffviewer-marker-added'))!;
            expect(removed.querySelector('[aria-hidden="true"]')!.textContent).toBe('−');
            expect(removed.querySelector('.p-hidden-accessible')!.textContent).toBe('Removed');
            expect(added.querySelector('[aria-hidden="true"]')!.textContent).toBe('+');
            expect(added.querySelector('.p-hidden-accessible')!.textContent).toBe('Added');
        });

        it('should make the scrollable region focusable and named', () => {
            const viewport = q('.p-diffviewer-viewport')!;
            expect(viewport.getAttribute('tabindex')).toBe('0');
            expect(viewport.getAttribute('role')).toBe('region');
            expect(viewport.getAttribute('aria-label')).toBe('Changes');
        });

        it('should use the ariaLabel input', async () => {
            const fixture2 = TestBed.createComponent(DiffViewer);
            fixture2.componentRef.setInput('ariaLabel', 'Suggested edit');
            fixture2.detectChanges();
            await fixture2.whenStable();
            expect(fixture2.nativeElement.querySelector('.p-diffviewer-viewport').getAttribute('aria-label')).toBe('Suggested edit');
            fixture2.destroy();
        });

        it('should replace the labels', async () => {
            host.labels.set({ added: 'Ajouté', removed: 'Supprimé', changeCountOne: '{0} modification', noChanges: 'Aucune différence' });
            await render();
            expect(qa('.p-diffviewer-marker .p-hidden-accessible').map((span) => span.textContent)).toEqual(['Supprimé', 'Ajouté']);
            expect(q('.p-diffviewer-change-count')!.textContent).toBe('1 modification');
            expect(qa('.p-diffviewer-header-button')[1].getAttribute('aria-label')).toBe('Next change');
        });

        it('should hide the virtual scroll spacers from assistive technologies', async () => {
            host.oldValue.set(lines(1000).join('\n'));
            host.newValue.set(lines(1000, 'other').join('\n'));
            host.scrollHeight.set('300px');
            await render();
            for (const spacer of qa('.p-diffviewer-spacer')) {
                expect(spacer.getAttribute('aria-hidden')).toBe('true');
            }
        });
    });

    describe('Translation', () => {
        const count = () => q('.p-diffviewer-change-count')!.textContent;

        it('should read the diffViewer section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ diffViewer: { noChanges: 'Aucune différence', nextChange: 'Modification suivante' } });
            await render();
            expect(qa('.p-diffviewer-header-button')[1].getAttribute('aria-label')).toBe('Modification suivante');

            config.setTranslation({ diffViewer: { nextChange: 'Nächste Änderung', changeCount: '{count, plural, one {# Änderung} other {# Änderungen}}' } });
            await render();
            expect(qa('.p-diffviewer-header-button')[1].getAttribute('aria-label')).toBe('Nächste Änderung');
            expect(count()).toBe('1 Änderung');

            host.newValue.set(host.oldValue());
            await render();
            expect(q('.p-diffviewer-empty')!.textContent).toBe('Aucune différence');
        });

        it('should let the labels input win over the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ diffViewer: { nextChange: 'Modification suivante', previousChange: 'Modification précédente' } });
            host.labels.set({ nextChange: 'Suivante' });
            await render();
            expect(qa('.p-diffviewer-header-button')[0].getAttribute('aria-label')).toBe('Modification précédente');
            expect(qa('.p-diffviewer-header-button')[1].getAttribute('aria-label')).toBe('Suivante');
        });

        it('should pick the plural form of the counts for the locale', async () => {
            expect(count()).toBe('1 change');
            host.oldValue.set('a\nb\nc\nd');
            host.newValue.set('a\nB\nc\nd\ne\nf');
            await render();
            expect(count()).toBe('2 changes');

            const config = TestBed.inject(Exhaustive);
            config.locale.set('pl');
            config.setTranslation({ diffViewer: { changeCount: '{count, plural, one {# zmiana} few {# zmiany} many {# zmian} other {# zmiany}}' } });
            await render();
            expect(count()).toBe('2 zmiany');
            host.oldValue.set(lines(10).join('\n'));
            host.newValue.set(
                lines(10)
                    .map((line, index) => (index % 2 ? line : `${line}!`))
                    .join('\n')
            );
            await render();
            expect(viewer.stats().changes).toBe(5);
            expect(count()).toBe('5 zmian');
        });

        it('should pick the plural form of the collapsed lines', async () => {
            host.oldValue.set(lines(30).join('\n'));
            host.newValue.set(
                lines(30)
                    .map((line, index) => (index === 0 ? 'first' : line))
                    .join('\n')
            );
            host.expandStep.set(1);
            await render();
            expect(q('tr.p-diffviewer-gap')!.textContent).toContain('Show 26 unchanged lines');
            expect(q('tr.p-diffviewer-gap button[aria-label]')!.getAttribute('aria-label')).toMatch(/^Show 1 more line at the (top|bottom)$/);
        });

        it('should still honour a changeCountOne and a positional changeCount', async () => {
            host.labels.set({ changeCountOne: 'Une seule modification ({0})', changeCount: '{0} modifications' });
            await render();
            expect(count()).toBe('Une seule modification (1)');
            host.oldValue.set('a\nb\nc\nd');
            host.newValue.set('a\nB\nc\nd\ne\nf');
            await render();
            expect(count()).toBe('2 modifications');
        });

        it('should let every text be overridden', async () => {
            const labels: Partial<DiffViewerLabels> = Object.fromEntries(Object.keys(DIFF_VIEWER_DEFAULT_LABELS).map((name) => [name, `T:${name};`]));
            host.labels.set(labels);
            host.oldValue.set(lines(30).join('\n'));
            host.newValue.set(
                lines(30)
                    .map((line, index) => (index === 0 ? 'first' : line))
                    .join('\n')
            );
            await render();
            const texts = [el.textContent!, ...qa('[aria-label], [title]').flatMap((node) => [node.getAttribute('aria-label') ?? '', node.getAttribute('title') ?? ''])].join(' ');
            // Only the overridden texts and the compared lines are left
            expect(texts.replace(/T:\w+;|line \d+|first/g, '')).not.toMatch(/[a-z]/i);
            expect(texts).toContain('T:changeCount');
            expect(texts).toContain('T:expandAll');
        });
    });

    describe('Virtual scroll', () => {
        beforeEach(async () => {
            host.oldValue.set(lines(5000).join('\n'));
            host.newValue.set(lines(5000, 'row').join('\n'));
            host.view.set('unified');
            host.scrollHeight.set('400px');
            await render();
        });

        it('should render only the visible rows of a 5 000 line diff', () => {
            expect(viewer.virtual()).toBe(true);
            expect(el.classList).toContain('p-diffviewer-virtual');
            const rendered = qa('tr.p-diffviewer-row').length;
            expect(rendered).toBeGreaterThan(10);
            expect(rendered).toBeLessThan(200);
            expect(viewer.items().length).toBe(10000);
            expect(q('.p-diffviewer-spacer')).not.toBeNull();
        });

        it('should render other rows when scrolled', async () => {
            const viewport = q('.p-diffviewer-viewport')!;
            viewport.scrollTop = 50000;
            viewport.dispatchEvent(new Event('scroll'));
            await render();
            const first = qa('tr.p-diffviewer-row')[0].querySelector('.p-diffviewer-code')!.textContent!;
            expect(first).not.toBe('line 1');
        });

        it('should scroll to a change out of view', async () => {
            host.oldValue.set(lines(5000).join('\n'));
            const changed = lines(5000);
            changed[3999] = 'far away';
            host.newValue.set(changed.join('\n'));
            host.collapse.set(false);
            await render();
            expect(viewer.virtual()).toBe(true);
            viewer.nextHunk();
            await render();
            expect(document.activeElement).toBe(q('[data-hunk-start="0"]'));
            expect(q('.p-diffviewer-viewport')!.scrollTop).toBeGreaterThan(1000);
        });

        it('should not virtualize below the threshold or with wrapped lines', async () => {
            host.oldValue.set(lines(100).join('\n'));
            host.newValue.set(lines(100, 'row').join('\n'));
            await render();
            expect(viewer.virtual()).toBe(false);
            expect(q('.p-diffviewer-spacer')).toBeNull();
            host.threshold.set(100);
            await render();
            expect(viewer.virtual()).toBe(true);
            host.wrap.set(true);
            await render();
            expect(viewer.virtual()).toBe(false);
        });

        it('should render a 5 000 line split diff with every line changed quickly and with few rows', async () => {
            host.view.set('split');
            host.scrollHeight.set(undefined);
            const changed = lines(5000).map((line, index) => (index % 2 ? line + ' changed' : line.toUpperCase()));
            const start = performance.now();
            host.newValue.set(changed.join('\n'));
            await render();
            expect(performance.now() - start).toBeLessThan(3000);
            expect(viewer.virtual()).toBe(true);
            expect(qa('tr.p-diffviewer-row').length).toBeLessThan(200);
        });

        it('should give the viewport a default height for virtual scrolling', async () => {
            host.scrollHeight.set(undefined);
            await render();
            expect(viewer.virtual()).toBe(true);
            expect(q('.p-diffviewer-viewport')!.style.maxHeight).toBe('36rem');
            host.oldValue.set('a');
            host.newValue.set('b');
            await render();
            expect(q('.p-diffviewer-viewport')!.style.maxHeight).toBe('');
        });
    });

    describe('Syntax highlighting', () => {
        it('should be off without a highlighter', async () => {
            host.language.set('ts');
            await render();
            expect(q('.p-diffviewer-code span[class]')).toBeNull();
        });

        it('should render the highlighted tokens with their classes', async () => {
            const highlighter = (code: string) => code.replace(/const/g, '<span class="hljs-keyword">const</span>');
            host.oldValue.set('const a = 1;');
            host.newValue.set('const a = 2;');
            host.language.set('ts');
            host.highlighter.set(highlighter);
            await render();
            const keywords = qa('.hljs-keyword');
            expect(keywords.length).toBe(2);
            expect(keywords[0].textContent).toBe('const');
            // the inline change is kept on top of the highlighting
            expect(qa('.p-diffviewer-inline-added').map((span) => span.textContent)).toEqual(['2']);
            expect(qa('.p-diffviewer-code')[1].textContent).toBe('const a = 2;');
        });

        it('should apply an asynchronous highlighter once it resolves', async () => {
            let resolve!: (value: string) => void;
            host.highlighter.set(() => new Promise<string>((r) => (resolve = r)));
            host.oldValue.set('x');
            host.newValue.set('y');
            host.language.set('js');
            await render();
            expect(q('.hljs-title')).toBeNull();
            resolve('<span class="hljs-title">y</span>');
            await render();
            expect(q('.hljs-title')!.textContent).toBe('y');
        });

        it('should ignore a highlighter that fails or changes the text', async () => {
            host.language.set('js');
            host.highlighter.set(() => {
                throw new Error('boom');
            });
            await render();
            expect(qa('.p-diffviewer-code-added')[0].textContent).toBe('B');
            host.highlighter.set(() => '<span class="hljs-x">other</span>');
            await render();
            expect(q('.hljs-x')).toBeNull();
        });

        it('should default the language to json in JSON mode', async () => {
            const calls: string[] = [];
            host.highlighter.set((code, language) => {
                calls.push(language);
                return null;
            });
            host.json.set(true);
            host.oldValue.set('{"a":1}');
            host.newValue.set('{"a":2}');
            await render();
            expect(calls).toContain('json');
        });

        it('should split highlighted HTML into lines without HTML injection', () => {
            const html = '<span class="hljs-comment">/* a\nb */</span>\n<span class="hljs-string">&quot;&lt;img&gt;&quot;</span>';
            const result = splitHighlightedLines(html, '/* a\nb */\n"<img>"');
            expect(result).toEqual([[{ text: '/* a', className: 'hljs-comment' }], [{ text: 'b */', className: 'hljs-comment' }], [{ text: '"<img>"', className: 'hljs-string' }]]);
            expect(splitHighlightedLines('<b>x</b>', 'x')).toBeNull();
            expect(splitHighlightedLines('x', 'y')).toBeNull();
        });
    });

    describe('Pass-through and unstyled', () => {
        it('should apply pass-through attributes', async () => {
            host.pt.set({ root: { 'data-test': 'root' } as never, viewport: { 'data-test': 'viewport' } as never, row: { 'data-test': 'row' } as never });
            await render();
            expect(el.getAttribute('data-test')).toBe('root');
            expect(q('.p-diffviewer-viewport')!.getAttribute('data-test')).toBe('viewport');
            expect(q('tr.p-diffviewer-row')!.getAttribute('data-test')).toBe('row');
        });

        it('should drop the classes when unstyled', async () => {
            host.unstyled.set(true);
            await render();
            expect(el.classList).not.toContain('p-diffviewer');
            expect(el.querySelector('table')!.className).toBe('');
            expect(el.querySelector('[data-diff-row="line"]')).not.toBeNull();
        });
    });
});

@Component({
    standalone: true,
    imports: [DiffViewer],
    template: `<p-diff-viewer [oldValue]="oldValue" [newValue]="newValue" view="split" />`
})
class ContrastHost {
    oldValue = 'one\ntwo\nthree';
    newValue = 'one\nTWO\nthree';
}

describe('DiffViewer line number contrast', () => {
    const presets = { Aura, Lara, Nora, Material };

    // composites the colors in order on a 1x1 canvas, so the browser resolves color-mix and alpha
    const composite = (...colors: string[]) => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        context.canvas.width = context.canvas.height = 1;
        for (const color of colors) {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
        }
        return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
    };
    const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((value) => {
            const channel = value / 255;
            return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: number[], b: number[]) => {
        const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (high + 0.05) / (low + 0.05);
    };

    afterEach(() => {
        document.documentElement.classList.remove('dv-dark');
    });

    for (const [name, preset] of Object.entries(presets)) {
        for (const mode of ['light', 'dark']) {
            it(`should keep changed line numbers at 4.5:1 in ${name} ${mode}`, async () => {
                TestBed.resetTestingModule();
                TestBed.configureTestingModule({
                    imports: [ContrastHost],
                    providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset, options: { darkModeSelector: '.dv-dark' } } })]
                });
                document.documentElement.classList.toggle('dv-dark', mode === 'dark');
                const fixture = TestBed.createComponent(ContrastHost);
                fixture.detectChanges();
                await fixture.whenStable();
                await flush();

                const root = fixture.nativeElement.querySelector('.p-diffviewer') as HTMLElement;
                const rootBackground = getComputedStyle(root).backgroundColor;
                // the diff can sit on the page or on a lighter translucent card, test both ends
                const pageBackgrounds = mode === 'dark' ? ['#000000', '#27272a'] : ['#ffffff'];

                for (const type of ['added', 'removed']) {
                    const cell = root.querySelector(`.p-diffviewer-line-number-${type}`) as HTMLElement;
                    expect(cell).not.toBeNull();
                    const style = getComputedStyle(cell);

                    for (const page of [rootBackground, ...pageBackgrounds]) {
                        const background = composite(page, style.backgroundColor);
                        const text = composite(page, style.backgroundColor, style.color);

                        expect(contrast(text, background), `${type} over ${page}`).toBeGreaterThanOrEqual(4.5);
                    }
                }

                fixture.destroy();
            });
        }
    }
});
