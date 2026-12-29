import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import type {
    GanttCalendar,
    GanttColumn,
    GanttDependency,
    GanttDependencyCreateEvent,
    GanttDependencyDeleteEvent,
    GanttExpandedChangeEvent,
    GanttLabels,
    GanttPassThrough,
    GanttSelectionChangeEvent,
    GanttTask,
    GanttTaskChangeEvent,
    GanttTaskClickEvent,
    GanttViewMode
} from '@exhaustive-ui/core/types/gantt';
import { readXlsx } from '@exhaustive-ui/core/xlsx';
import { createTextMatcher } from '@exhaustive-ui/core/utils';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';
import { Gantt, GANTT_DEFAULT_LABELS } from './gantt';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

function relaunchTasks(): GanttTask[] {
    return [
        { id: 'd', name: 'Discovery', start: '2026-12-07' },
        { id: 'd1', name: 'Stakeholder interviews', parent: 'd', start: '2026-12-07', duration: 5, progress: 100 },
        { id: 'd2', name: 'Audit of the current site', parent: 'd', start: '2026-12-07', duration: 4, progress: 100 },
        { id: 'd3', name: 'Brief approved', parent: 'd', start: '2026-12-07', type: 'milestone', progress: 100 },
        { id: 's', name: 'Design', start: '2026-12-07' },
        { id: 's1', name: 'Wireframes', parent: 's', start: '2026-12-15', duration: 6, progress: 60 },
        { id: 's2', name: 'Visual design', parent: 's', start: '2026-12-23', duration: 8 },
        { id: 's3', name: 'Design review', parent: 's', start: '2027-01-01', type: 'milestone' },
        { id: 'b', name: 'Build', start: '2026-12-07' },
        { id: 'b1', name: 'Front-end development', parent: 'b', start: '2027-01-04', duration: 12 },
        { id: 'b2', name: 'Content migration', parent: 'b', start: '2026-12-15', duration: 7, progress: 40 },
        { id: 'b3', name: 'QA and accessibility', parent: 'b', start: '2027-01-20', duration: 5 },
        { id: 'L', name: 'Launch', start: '2027-01-26', type: 'milestone' }
    ];
}

function relaunchDependencies(): GanttDependency[] {
    return [
        { id: 1, from: 'd1', to: 'd2', type: 'SS', lag: 2 },
        { id: 2, from: 'd1', to: 'd3' },
        { id: 3, from: 'd2', to: 'd3' },
        { id: 4, from: 'd3', to: 's1' },
        { id: 5, from: 's1', to: 's2' },
        { id: 6, from: 's2', to: 's3' },
        { id: 7, from: 's3', to: 'b1' },
        { id: 8, from: 'd3', to: 'b2' },
        { id: 9, from: 'b1', to: 'b3' },
        { id: 10, from: 'b2', to: 'b3' },
        { id: 11, from: 'b3', to: 'L' }
    ];
}

@Component({
    standalone: true,
    imports: [Gantt],
    template: `
        <div [attr.dir]="dir()" style="width: 1100px">
            <p-gantt
                [(tasks)]="tasks"
                [(dependencies)]="dependencies"
                [(viewMode)]="viewMode"
                [(showCriticalPath)]="critical"
                [(listWidth)]="listWidth"
                [columns]="columns()"
                [calendar]="calendar()"
                [autoSchedule]="autoSchedule()"
                [readonly]="readonly()"
                [disabled]="disabled()"
                [size]="size()"
                [locale]="locale()"
                [labels]="labels()"
                [pt]="pt()"
                [unstyled]="unstyled()"
                [showToolbar]="showToolbar()"
                [showStatusBar]="showStatusBar()"
                [scrollHeight]="scrollHeight()"
                todayDate="2026-12-18"
                (taskChange)="changes.push($event)"
                (taskClick)="clicks.push($event)"
                (taskDblClick)="dblClicks.push($event)"
                (selectionChange)="selections.push($event)"
                (dependencyCreate)="onCreate($event)"
                (dependencyDelete)="onDelete($event)"
                (expandedChange)="expansions.push($event)"
            >
                <ng-template #toolbarStart><span class="custom-start">Plan</span></ng-template>
                <ng-template #toolbarEnd><button type="button" class="custom-end">Share</button></ng-template>
            </p-gantt>
        </div>
    `
})
class TestHost {
    tasks = signal<GanttTask[]>(relaunchTasks());
    dependencies = signal<GanttDependency[]>(relaunchDependencies());
    viewMode = signal<GanttViewMode>('week');
    critical = signal(false);
    listWidth = signal(400);
    columns = signal<GanttColumn[]>([{ field: 'name' }, { field: 'start', width: 84 }, { field: 'duration', width: 64 }]);
    calendar = signal<GanttCalendar | undefined>(undefined);
    autoSchedule = signal(true);
    readonly = signal(false);
    disabled = signal(false);
    size = signal<'small' | 'large' | undefined>(undefined);
    locale = signal<string | undefined>('en-US');
    labels = signal<Partial<GanttLabels> | undefined>(undefined);
    pt = signal<GanttPassThrough | undefined>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    showToolbar = signal(true);
    showStatusBar = signal(true);
    scrollHeight = signal('32rem');
    dir = signal<'ltr' | 'rtl'>('ltr');
    changes: GanttTaskChangeEvent[] = [];
    clicks: GanttTaskClickEvent[] = [];
    dblClicks: GanttTaskClickEvent[] = [];
    selections: GanttSelectionChangeEvent[] = [];
    creates: GanttDependencyCreateEvent[] = [];
    deletes: GanttDependencyDeleteEvent[] = [];
    expansions: GanttExpandedChangeEvent[] = [];
    preventCreate = false;
    preventDelete = false;
    onCreate(event: GanttDependencyCreateEvent) {
        this.creates.push(event);
        if (this.preventCreate) event.preventDefault();
    }
    onDelete(event: GanttDependencyDeleteEvent) {
        this.deletes.push(event);
        if (this.preventDelete) event.preventDefault();
    }
}

describe('Gantt', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;
    let gantt: Gantt;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };
    const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector(selector) as T | null;
    const qa = <T extends Element = HTMLElement>(selector: string) => Array.from(el.querySelectorAll(selector)) as T[];
    const grid = () => q('[role="treegrid"]')!;
    const key = async (key: string, init: KeyboardEventInit = {}, target: Element = grid()) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await render();
        return event;
    };
    const rowOf = (name: string) => qa('[role="row"][data-p-index]').find((row) => row.textContent?.includes(name)) ?? null;
    const task = (id: string) => host.tasks().find((t) => t.id === id)!;
    const barOf = (index: number) => q(`[data-p-task="${index}"]`);
    const indexOf = (id: string) => host.tasks().findIndex((t) => t.id === id);
    const pointer = (type: string, target: EventTarget, x: number, y: number, init: PointerEventInit = {}) => {
        const event = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true, ...init });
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
        el = fixture.nativeElement.querySelector('p-gantt');
        await render();
        gantt = fixture.debugElement.query((debug) => debug.componentInstance instanceof Gantt).componentInstance as Gantt;
        await render();
    });

    afterEach(() => fixture.destroy());

    describe('rendering', () => {
        it('renders the toolbar, the treegrid, the timeline and the status bar', () => {
            expect(el.classList).toContain('p-gantt');
            expect(q('[role="toolbar"]')).not.toBeNull();
            expect(q('.custom-start')).not.toBeNull();
            expect(q('.custom-end')).not.toBeNull();
            expect(grid()).not.toBeNull();
            expect(q('.p-gantt-timeline')!.getAttribute('aria-hidden')).toBe('true');
            expect(q('.p-gantt-status-bar')).not.toBeNull();
            expect(qa('[role="columnheader"]').map((h) => h.textContent!.trim())).toEqual(['Task', 'Start', 'Duration']);
        });

        it('renders one row per visible task with the scheduled dates', () => {
            const rows = qa('[role="row"][data-p-index]');
            expect(rows.length).toBe(13);
            expect(rowOf('Wireframes')!.textContent).toContain('Dec 15');
            expect(rowOf('Wireframes')!.textContent).toContain('6d');
            expect(rowOf('Visual design')!.textContent).toContain('8d');
        });

        it('draws bars, summary brackets and milestones', () => {
            expect(qa('.p-gantt-bar').length).toBeGreaterThanOrEqual(6);
            expect(qa('.p-gantt-summary').length).toBe(3);
            expect(qa('.p-gantt-milestone').length).toBe(3);
            const wireframes = barOf(indexOf('s1'))!;
            expect(wireframes.style.width).toBe(`${8 * 16}px`); // Tuesday 15 to Tuesday 22, eight calendar days
            const progress = wireframes.querySelector('.p-gantt-progress') as HTMLElement;
            expect(progress.style.width).toBe('60%');
        });

        it('draws the timeline header, the weekends and the today line', () => {
            const top = qa('.p-gantt-scale-cell-top').map((cell) => cell.textContent!.trim());
            expect(top).toContain('December 2026');
            expect(qa('.p-gantt-scale-row-bottom .p-gantt-scale-cell').some((cell) => cell.textContent!.includes('Dec 6'))).toBe(true);
            expect(qa('.p-gantt-non-working').length).toBeGreaterThan(0);
            expect(q('.p-gantt-today')).not.toBeNull();
        });

        it('draws the dependency arrows', () => {
            const links = qa('.p-gantt-link-group');
            expect(links.length).toBe(11);
            const d = links[0].querySelector('.p-gantt-link')!.getAttribute('d')!;
            expect(d.startsWith('M')).toBe(true);
        });

        it('shows week numbers in the week scale', () => {
            expect(qa('.p-gantt-week-number').map((cell) => cell.textContent!.trim())).toContain('W50');
        });

        it('switches the time scale and keeps the model in sync', async () => {
            host.viewMode.set('day');
            await render();
            expect(barOf(indexOf('s1'))!.style.width).toBe(`${8 * 32}px`);
            const buttons = qa('.p-gantt-view-mode .p-togglebutton');
            expect(buttons.length).toBe(4);
            buttons[2].click();
            await render();
            expect(host.viewMode()).toBe('month');
            expect(qa('.p-gantt-scale-cell-top').map((c) => c.textContent!.trim())).toContain('2026');
            buttons[3].click();
            await render();
            expect(host.viewMode()).toBe('quarter');
            expect(qa('.p-gantt-scale-row-bottom .p-gantt-scale-cell').map((c) => c.textContent!.trim())).toContain('Q4');
        });

        it('keeps the selected task in view when the scale changes', async () => {
            gantt.select('b3');
            gantt.scrollToTask('b3');
            await render();
            for (const mode of ['day', 'month', 'week'] as const) {
                host.viewMode.set(mode);
                await render();
                await render();
                const viewport = grid();
                const bar = barOf(indexOf('b3'))!;
                expect(bar, mode).not.toBeNull();
                const x = parseFloat(bar.style.insetInlineStart);
                expect(x, mode).toBeGreaterThanOrEqual(viewport.scrollLeft - 1);
                expect(x, mode).toBeLessThanOrEqual(viewport.scrollLeft + viewport.clientWidth - host.listWidth());
            }
        });

        it('hides the toolbar and the status bar', async () => {
            host.showToolbar.set(false);
            host.showStatusBar.set(false);
            await render();
            expect(q('[role="toolbar"]')).toBeNull();
            expect(q('.p-gantt-status-bar')).toBeNull();
        });

        it('applies the sizes', async () => {
            host.size.set('small');
            await render();
            expect(el.classList).toContain('p-gantt-sm');
            expect(rowOf('Design')!.style.height).toBe('30px');
            host.size.set('large');
            await render();
            expect(rowOf('Design')!.style.height).toBe('42px');
        });

        it('renders custom columns', async () => {
            host.columns.set([
                { field: 'name', header: 'Name' },
                { field: 'end', width: 90 },
                { field: 'progress', width: 70 },
                { field: 'predecessors', width: 120 },
                { field: 'owner', header: 'Owner', width: 80 }
            ]);
            host.tasks.update((tasks) => tasks.map((t) => (t.id === 's1' ? { ...t, data: { owner: 'Ada' } } : t)));
            await render();
            expect(qa('[role="columnheader"]').map((h) => h.textContent!.trim())).toEqual(['Name', 'End', 'Progress', 'Predecessors', 'Owner']);
            const wireframes = rowOf('Wireframes')!;
            expect(wireframes.textContent).toContain('Dec 22');
            expect(wireframes.textContent).toContain('60%');
            expect(wireframes.textContent).toContain('Brief approved');
            expect(wireframes.textContent).toContain('Ada');
        });
    });

    describe('accessibility', () => {
        it('exposes a treegrid with levels, sets and row indexes', () => {
            expect(grid().getAttribute('aria-rowcount')).toBe('14');
            expect(grid().getAttribute('aria-label')).toBe('Gantt chart');
            const design = rowOf('Design')!;
            expect(design.getAttribute('aria-level')).toBe('1');
            expect(design.getAttribute('aria-expanded')).toBe('true');
            expect(design.getAttribute('aria-posinset')).toBe('2');
            expect(design.getAttribute('aria-setsize')).toBe('4');
            const wireframes = rowOf('Wireframes')!;
            expect(wireframes.getAttribute('aria-level')).toBe('2');
            expect(wireframes.getAttribute('aria-expanded')).toBeNull();
            expect(wireframes.getAttribute('aria-rowindex')).toBe('7');
            expect(wireframes.getAttribute('aria-posinset')).toBe('1');
            expect(wireframes.getAttribute('aria-setsize')).toBe('3');
        });

        it('moves the active row with the arrows and describes it', async () => {
            grid().focus();
            await key('ArrowDown');
            expect(grid().getAttribute('aria-activedescendant')).toBe(rowOf('Discovery')!.id);
            await key('ArrowDown');
            const row = rowOf('Stakeholder interviews')!;
            expect(grid().getAttribute('aria-activedescendant')).toBe(row.id);
            expect(row.getAttribute('aria-selected')).toBe('true');
            const description = el.querySelector(`#${row.getAttribute('aria-describedby')}`)!.textContent!;
            expect(description).toContain('Dec 7 – Dec 11');
            expect(description).toContain('5 working days');
            expect(description).toContain('100% done');
            expect(description).toContain('Successors: Audit of the current site and Brief approved');
            await key('End');
            expect(grid().getAttribute('aria-activedescendant')).toBe(rowOf('Launch')!.id);
            await key('Home');
            expect(grid().getAttribute('aria-activedescendant')).toBe(rowOf('Discovery')!.id);
            await key('PageDown');
            expect(gantt.selectedId()).not.toBe('d');
            await key('End', { ctrlKey: true });
            expect(gantt.selectedId()).toBe('L');
        });

        it('collapses and expands with the logical arrows, and moves to the parent', async () => {
            gantt.select('s');
            await render();
            await key('ArrowLeft');
            expect(rowOf('Design')!.getAttribute('aria-expanded')).toBe('false');
            expect(rowOf('Wireframes')).toBeNull();
            expect(host.expansions.at(-1)).toMatchObject({ expanded: false });
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toContain('Design collapsed');
            await key('ArrowRight');
            expect(rowOf('Wireframes')).not.toBeNull();
            await key('ArrowRight');
            expect(gantt.selectedId()).toBe('s1');
            await key('ArrowLeft');
            expect(gantt.selectedId()).toBe('s');
        });

        it('mirrors the horizontal keys in right to left', async () => {
            host.dir.set('rtl');
            await render();
            gantt.select('s');
            await render();
            await key('ArrowRight');
            expect(rowOf('Design')!.getAttribute('aria-expanded')).toBe('false');
        });

        it('describes the slack when the critical path is shown', async () => {
            host.critical.set(true);
            gantt.select('b2');
            await render();
            expect(gantt.activeDescription()).toContain('Slack 19 days');
            gantt.select('s1');
            await render();
            expect(gantt.activeDescription()).toContain('On the critical path');
        });

        it('has a keyboard help and a labelled splitter', () => {
            expect(el.querySelector(`#${grid().getAttribute('aria-describedby')}`)!.textContent).toContain('Alt');
            const splitter = q('[role="separator"]')!;
            expect(splitter.getAttribute('aria-valuenow')).toBe('400');
            expect(splitter.getAttribute('aria-label')).toBe('Resize the task list');
        });

        it('resizes the list with the splitter keys', async () => {
            const splitter = q('[role="separator"]')!;
            await key('ArrowRight', {}, splitter);
            expect(host.listWidth()).toBe(416);
            await key('Home', {}, splitter);
            expect(host.listWidth()).toBe(120);
        });
    });

    describe('editing with the keyboard', () => {
        it('moves a task by one working day and pushes its successors', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            expect(task('s1').start).toBe('2026-12-16');
            // Visual design was pushed to follow
            expect(task('s2').start).toBe('2026-12-24');
            const causes = host.changes.map((change) => `${change.task.id}:${change.cause}`);
            expect(causes).toContain('s1:keyboard');
            expect(causes).toContain('s2:schedule');
            await flush(300);
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toMatch(/Wireframes moved to Dec 16 – Dec 23, \d+ successors rescheduled/);
        });

        it('refuses to move a task before its predecessors and says why', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowLeft', { altKey: true });
            expect(task('s1').start).toBe('2026-12-15');
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toContain('can not start before Dec 15');
        });

        it('never pulls successors back', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            await key('ArrowLeft', { altKey: true });
            expect(task('s1').start).toBe('2026-12-15');
            expect(task('s2').start).toBe('2026-12-24');
        });

        it('changes the duration with Alt and Shift', async () => {
            gantt.select('b2');
            await render();
            await key('ArrowRight', { altKey: true, shiftKey: true });
            expect(task('b2').duration).toBe(8);
            await key('ArrowLeft', { altKey: true, shiftKey: true });
            await key('ArrowLeft', { altKey: true, shiftKey: true });
            expect(task('b2').duration).toBe(6);
            expect(host.changes.at(-1)!.cause).toBe('keyboard');
        });

        it('changes the progress with Alt and Page Up or Page Down', async () => {
            gantt.select('b2');
            await render();
            await key('PageUp', { altKey: true });
            expect(task('b2').progress).toBe(50);
            await key('PageDown', { altKey: true });
            await key('PageDown', { altKey: true });
            expect(task('b2').progress).toBe(30);
        });

        it('keeps the end date form of a task', async () => {
            host.tasks.update((tasks) => tasks.map((t) => (t.id === 'b2' ? { id: 'b2', name: 'Content migration', parent: 'b', start: '2026-12-15', end: '2026-12-23' } : t)));
            await render();
            gantt.select('b2');
            await render();
            await key('ArrowRight', { altKey: true, shiftKey: true });
            expect(task('b2').end).toBe('2026-12-24');
            expect(task('b2').duration).toBeUndefined();
        });

        it('writes the dates with the type of the model', async () => {
            host.tasks.update((tasks) => tasks.map((t) => (t.id === 'b2' ? { ...t, start: new Date(2026, 11, 15) } : t)));
            await render();
            gantt.select('b2');
            await render();
            await key('ArrowRight', { altKey: true });
            const start = task('b2').start as Date;
            expect(start instanceof Date).toBe(true);
            expect([start.getFullYear(), start.getMonth(), start.getDate()]).toEqual([2026, 11, 16]);
        });

        it('renames a task with Enter', async () => {
            gantt.select('s1');
            await render();
            await key('Enter');
            const input = q<HTMLInputElement>('.p-gantt-name-editor')!;
            expect(input).not.toBeNull();
            expect(document.activeElement).toBe(input);
            input.value = 'Wireframes v2';
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            await render();
            expect(task('s1').name).toBe('Wireframes v2');
            expect(host.changes.at(-1)!.cause).toBe('edit');
            expect(document.activeElement).toBe(grid());
        });

        it('cancels the renaming with Escape', async () => {
            gantt.select('s1');
            await render();
            await key('F2');
            const input = q<HTMLInputElement>('.p-gantt-name-editor')!;
            input.value = 'Nope';
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await render();
            expect(task('s1').name).toBe('Wireframes');
        });

        it('does not change summaries, read-only tasks or a read-only chart', async () => {
            gantt.select('s');
            await render();
            await key('ArrowRight', { altKey: true });
            expect(host.changes.length).toBe(0);
            host.tasks.update((tasks) => tasks.map((t) => (t.id === 'b2' ? { ...t, readonly: true } : t)));
            gantt.select('b2');
            await render();
            await key('ArrowRight', { altKey: true });
            expect(host.changes.length).toBe(0);
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toContain('read-only');
            host.readonly.set(true);
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            await key('Enter');
            expect(host.changes.length).toBe(0);
            expect(q('.p-gantt-name-editor')).toBeNull();
        });

        it('undoes and redoes every change', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            await key('ArrowRight', { altKey: true, shiftKey: true });
            expect(task('s1').start).toBe('2026-12-16');
            expect(task('s1').duration).toBe(7);
            await key('z', { ctrlKey: true });
            expect(task('s1').duration).toBe(6);
            await key('z', { ctrlKey: true });
            expect(task('s1').start).toBe('2026-12-15');
            expect(task('s2').start).toBe('2026-12-23');
            expect(host.changes.at(-1)!.cause).toBe('undo');
            await key('y', { ctrlKey: true });
            expect(task('s1').start).toBe('2026-12-16');
            await key('z', { ctrlKey: true, shiftKey: true });
            expect(task('s1').duration).toBe(7);
            expect(gantt.canRedo()).toBe(false);
        });

        it('keeps at least 100 steps of history', async () => {
            gantt.select('b2');
            await render();
            for (let k = 0; k < 120; k++) await key('ArrowRight', { altKey: true, shiftKey: true });
            expect(task('b2').duration).toBe(127);
            for (let k = 0; k < 120; k++) gantt.undo();
            await render();
            expect(task('b2').duration).toBe(7);
        });
    });

    describe('dependencies', () => {
        it('creates a dependency, pushes the successor and announces it', async () => {
            expect(gantt.createDependency('b2', 'b1', 'FS')).toBe(true);
            await render();
            expect(host.dependencies().length).toBe(12);
            expect(host.creates.length).toBe(1);
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toContain('Dependency added from Content migration to Front-end development');
        });

        it('refuses a dependency that makes a cycle and says why', async () => {
            expect(gantt.createDependency('L', 'd1')).toBe(false);
            await render();
            expect(host.dependencies().length).toBe(11);
            expect(q('.p-hidden-accessible[aria-live]')!.textContent).toContain('cycle');
            expect(gantt.createDependency('s', 's1')).toBe(false);
            expect(gantt.createDependency('b2', 'b3')).toBe(false); // exists
        });

        it('lets a listener refuse a dependency', async () => {
            host.preventCreate = true;
            expect(gantt.createDependency('b2', 'b1')).toBe(false);
            await render();
            expect(host.dependencies().length).toBe(11);
        });

        it('selects an arrow and removes it with Delete', async () => {
            const hit = q('.p-gantt-link-group .p-gantt-link-hit')!;
            pointer('pointerdown', hit, 0, 0);
            await render();
            expect(gantt.selectedLinkId()).not.toBeNull();
            expect(q('.p-gantt-link-selected')).not.toBeNull();
            await key('Delete');
            expect(host.dependencies().length).toBe(10);
            expect(host.deletes.length).toBe(1);
            gantt.undo();
            await render();
            expect(host.dependencies().length).toBe(11);
        });

        it('lets a listener keep a dependency', async () => {
            host.preventDelete = true;
            expect(gantt.deleteDependency(host.dependencies()[0])).toBe(false);
            expect(host.dependencies().length).toBe(11);
        });

        it('links tasks from the dialog of the context menu', async () => {
            gantt.select('b2');
            await render();
            const items = gantt.buildMenu(indexOf('b2'));
            expect(items.map((item) => item.id)).toEqual(['linkTo', 'removeDependency', undefined, 'rename', 'showInTimeline']);
            items[0].command!({} as any);
            await render();
            expect(gantt.linkDialog()).not.toBeNull();
            gantt.patchLinkDialog({ to: 'b1', type: 'SS', lag: 1 });
            gantt.confirmLinkDialog();
            await render();
            expect(gantt.linkDialog()).toBeNull();
            expect(host.dependencies().at(-1)).toMatchObject({ from: 'b2', to: 'b1', type: 'SS', lag: 1 });
        });

        it('shows the cycle in the dialog', async () => {
            gantt.openLinkDialog(indexOf('L'));
            gantt.patchLinkDialog({ to: 'd1' });
            gantt.confirmLinkDialog();
            await render();
            expect(gantt.linkDialog()!.error).toContain('cycle');
            gantt.closeLinkDialog();
        });

        it('isolates task names around the arrow in an RTL dependency menu label', async () => {
            host.dir.set('rtl');
            host.labels.set({ dependencyItem: '{from} ← {to}' });
            await render();
            const remove = gantt.buildMenu(indexOf('b3')).find((item) => item.id === 'removeDependency')!;
            const labels = remove.items!.map((item) => item.label);
            expect(labels).toContain('\u2068Front-end development\u2069 ← \u2068QA and accessibility\u2069');
        });

        it('keeps type-ahead on the isolated task names of the dependency menu', async () => {
            await render();
            const remove = gantt.buildMenu(indexOf('b3')).find((item) => item.id === 'removeDependency')!;
            const matcher = createTextMatcher('en-US');
            for (const item of remove.items!) {
                const label = item.label as string;
                expect(label.startsWith('\u2068')).toBe(true);
                expect(matcher.startsWith(label, label.replace(/[\u2066-\u2069]/g, '').charAt(0))).toBe(true);
            }
        });

        it('removes a dependency from the context menu', async () => {
            const items = gantt.buildMenu(indexOf('b3'));
            const remove = items.find((item) => item.id === 'removeDependency')!;
            expect(remove.items!.length).toBe(3);
            remove.items![0].command!({} as any);
            await render();
            expect(host.dependencies().length).toBe(10);
        });

        it('opens the context menu with Shift F10', async () => {
            gantt.select('s1');
            await render();
            grid().focus();
            await key('F10', { shiftKey: true });
            expect(gantt.menuItems().length).toBeGreaterThan(0);
            await flush(50);
            expect(document.querySelector('.p-contextmenu')).not.toBeNull();
            document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
    });

    describe('pointer', () => {
        it('selects a task when its row or its bar is clicked', async () => {
            const row = rowOf('Visual design')!;
            pointer('pointerdown', row, 10, 10);
            row.click();
            await render();
            expect(gantt.selectedId()).toBe('s2');
            expect(host.selections.at(-1)!.task!.id).toBe('s2');
            expect(host.clicks.at(-1)!.task.id).toBe('s2');
            expect(q('.p-gantt-status-bar')!.textContent).toContain('Visual design');
            const bar = barOf(indexOf('b2'))!;
            pointer('pointerdown', bar, 0, 0);
            pointer('pointerup', document.body, 0, 0);
            bar.click();
            await render();
            expect(gantt.selectedId()).toBe('b2');
        });

        it('moves a bar with a drag, snapped to working days, with a tooltip', async () => {
            const bar = barOf(indexOf('b2'))!;
            const rect = bar.getBoundingClientRect();
            const y = rect.top + rect.height / 2;
            pointer('pointerdown', bar, rect.left + 10, y);
            pointer('pointermove', document, rect.left + 10 + 16 * 7, y);
            await render();
            expect(q('.p-gantt-tooltip')!.textContent).toContain('Dec 22');
            pointer('pointerup', document, rect.left + 10 + 16 * 7, y);
            await render();
            expect(task('b2').start).toBe('2026-12-22');
            expect(host.changes.at(-1)).toMatchObject({ cause: 'drag' });
            expect(q('.p-gantt-tooltip')).toBeNull();
        });

        it('mirrors the drag in right to left', async () => {
            host.dir.set('rtl');
            await render();
            const bar = barOf(indexOf('b2'))!;
            const rect = bar.getBoundingClientRect();
            const y = rect.top + rect.height / 2;
            pointer('pointerdown', bar, rect.right - 10, y);
            pointer('pointermove', document, rect.right - 10 - 16 * 7, y);
            pointer('pointerup', document, rect.right - 10 - 16 * 7, y);
            await render();
            expect(task('b2').start).toBe('2026-12-22');
            expect(q('.p-gantt-links')!.style.transform).toBe('scaleX(-1)');
        });

        it('hides the overflow of a disabled chart', async () => {
            host.disabled.set(true);
            await render();
            expect(grid().style.overflow).toBe('hidden');
        });

        it('cannot drag a task before its predecessors', async () => {
            const bar = barOf(indexOf('b2'))!;
            const rect = bar.getBoundingClientRect();
            const y = rect.top + rect.height / 2;
            pointer('pointerdown', bar, rect.left + 10, y);
            pointer('pointermove', document, rect.left + 10 - 16 * 14, y);
            pointer('pointerup', document, rect.left + 10 - 16 * 14, y);
            await render();
            expect(task('b2').start).toBe('2026-12-15');
        });

        it('resizes a bar from its end', async () => {
            const bar = barOf(indexOf('b2'))!;
            const handle = bar.querySelector('[data-p-handle="resize"]')!;
            const rect = bar.getBoundingClientRect();
            const y = rect.top + rect.height / 2;
            pointer('pointerdown', handle, rect.right, y);
            pointer('pointermove', document, rect.right + 16 * 7, y);
            pointer('pointerup', document, rect.right + 16 * 7, y);
            await render();
            expect(task('b2').duration).toBe(12);
            expect(host.changes.at(-1)).toMatchObject({ cause: 'resize' });
        });

        it('changes the progress with its handle', async () => {
            const bar = barOf(indexOf('b2'))!;
            const handle = bar.querySelector('[data-p-handle="progress"]')!;
            const rect = bar.getBoundingClientRect();
            const y = rect.bottom;
            pointer('pointerdown', handle, rect.left + rect.width * 0.4, y);
            pointer('pointermove', document, rect.left + rect.width * 0.75, y);
            pointer('pointerup', document, rect.left + rect.width * 0.75, y);
            await render();
            expect(task('b2').progress).toBe(75);
            expect(host.changes.at(-1)).toMatchObject({ cause: 'progress' });
        });

        it('cancels a drag with Escape', async () => {
            const bar = barOf(indexOf('b2'))!;
            const rect = bar.getBoundingClientRect();
            const y = rect.top + rect.height / 2;
            pointer('pointerdown', bar, rect.left + 10, y);
            pointer('pointermove', document, rect.left + 200, y);
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            pointer('pointerup', document, rect.left + 200, y);
            await render();
            expect(task('b2').start).toBe('2026-12-15');
        });

        it('creates a dependency by dragging from the end dot to another bar', async () => {
            const from = barOf(indexOf('b2'))!;
            const dot = from.querySelector('[data-p-handle="link-end"]')!;
            const rect = dot.getBoundingClientRect();
            pointer('pointerdown', dot, rect.left + 2, rect.top + 2);
            const target = barOf(indexOf('s2'))!.getBoundingClientRect();
            pointer('pointermove', document, target.left + 4, target.top + target.height / 2);
            await render();
            expect(q('.p-gantt-link-preview')).not.toBeNull();
            pointer('pointerup', document, target.left + 4, target.top + target.height / 2);
            await render();
            expect(host.dependencies().at(-1)).toMatchObject({ from: 'b2', to: 's2', type: 'FS' });
        });

        it('chooses the type of the dependency by the half of the target', async () => {
            const from = barOf(indexOf('b2'))!;
            const dot = from.querySelector('[data-p-handle="link-start"]')!;
            const rect = dot.getBoundingClientRect();
            pointer('pointerdown', dot, rect.left + 2, rect.top + 2);
            const target = barOf(indexOf('s2'))!.getBoundingClientRect();
            pointer('pointermove', document, target.right - 4, target.top + target.height / 2);
            pointer('pointerup', document, target.right - 4, target.top + target.height / 2);
            await render();
            expect(host.dependencies().at(-1)).toMatchObject({ from: 'b2', to: 's2', type: 'SF' });
        });

        it('toggles a summary with its chevron', async () => {
            const toggler = rowOf('Build')!.querySelector('[data-p-toggler]') as HTMLElement;
            toggler.click();
            await render();
            expect(rowOf('Content migration')).toBeNull();
            expect(host.expansions.at(-1)).toMatchObject({ expanded: false });
        });
    });

    describe('toolbar and methods', () => {
        it('expands and collapses everything', async () => {
            const buttons = qa('.p-gantt-toolbar-button');
            buttons.find((b) => b.textContent!.includes('Collapse all'))!.click();
            await render();
            expect(qa('[role="row"][data-p-index]').length).toBe(4);
            buttons.find((b) => b.textContent!.includes('Expand all'))!.click();
            await render();
            expect(qa('[role="row"][data-p-index]').length).toBe(13);
        });

        it('toggles the critical path', async () => {
            const button = qa('.p-gantt-toolbar-button').find((b) => b.textContent!.includes('Critical path'))!;
            expect(button.getAttribute('aria-pressed')).toBe('false');
            button.click();
            await render();
            expect(host.critical()).toBe(true);
            expect(button.getAttribute('aria-pressed')).toBe('true');
            expect(barOf(indexOf('s1'))!.classList).toContain('p-gantt-bar-critical');
            expect(barOf(indexOf('b2'))!.classList).not.toContain('p-gantt-bar-critical');
            expect(qa('.p-gantt-link-critical').length).toBeGreaterThan(0);
        });

        it('selects and reveals a task', async () => {
            gantt.collapseAll();
            await render();
            gantt.select('b3');
            await render();
            expect(rowOf('QA and accessibility')).not.toBeNull();
            expect(gantt.selectedId()).toBe('b3');
            gantt.select(null);
            await render();
            expect(gantt.selectedId()).toBeNull();
        });

        it('scrolls to a date and to a task', async () => {
            const viewport = grid();
            gantt.scrollToDate('2027-01-20');
            await render();
            expect(viewport.scrollLeft).toBeGreaterThan(0);
            viewport.scrollLeft = 0;
            gantt.scrollToTask('L');
            await render();
            expect(viewport.scrollLeft).toBeGreaterThan(0);
        });

        it('exports the tasks to Excel', async () => {
            const sheet = gantt.toXlsxSheet();
            expect(sheet.rows.length).toBe(13);
            expect(sheet.columns.map((c) => c.header)).toContain('Predecessors');
            const original = URL.createObjectURL;
            let blob: Blob | null = null;
            URL.createObjectURL = (b: Blob) => {
                blob = b;
                return 'blob:test';
            };
            const revoke = URL.revokeObjectURL;
            URL.revokeObjectURL = () => {};
            const click = HTMLAnchorElement.prototype.click;
            HTMLAnchorElement.prototype.click = () => {};
            try {
                await gantt.exportXlsx('plan');
            } finally {
                URL.createObjectURL = original;
                HTMLAnchorElement.prototype.click = click;
                setTimeout(() => (URL.revokeObjectURL = revoke), 1100);
            }
            expect(blob).not.toBeNull();
            const workbook = await readXlsx(blob!);
            const rows = workbook.sheets[0].rows;
            expect(rows[0].map((cell: any) => cell?.value ?? cell)).toContain('Task');
            expect(JSON.stringify(rows)).toContain('Wireframes');
            expect(JSON.stringify(rows)).toContain('Brief approved (FS)');
        });

        it('draws the chart in a canvas for the PNG export', () => {
            const canvas = gantt.drawCanvas()!;
            expect(canvas).not.toBeNull();
            expect(canvas.width).toBeGreaterThan(400);
            expect(canvas.height).toBeGreaterThan(13 * 36);
            const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
            let dark = 0;
            for (let k = 0; k < pixels.length; k += 4) if (pixels[k] < 100) dark++;
            expect(dark).toBeGreaterThan(100);
        });
    });

    describe('calendar and locale', () => {
        it('reads the weekend of the locale: Friday and Saturday in Arabic', async () => {
            host.locale.set('ar-EG');
            await render();
            expect(gantt.workCalendar().workingDays).toEqual([0, 1, 2, 3, 4]);
        });

        it('skips the holidays', async () => {
            host.calendar.set({ holidays: ['2026-12-24', new Date(2026, 11, 25)] });
            await render();
            const scheduled = gantt.schedule().get('s2')!;
            // eight working days from 23 December, without 24 and 25 December
            expect(gantt.datesText(scheduled.start, scheduled.end, false)).toBe('Dec 23 – Jan 5, 2027');
        });

        it('counts calendar days', async () => {
            host.calendar.set({ calendarDays: true });
            await render();
            expect(qa('.p-gantt-non-working').length).toBe(0);
            const scheduled = gantt.schedule().get('d1')!;
            expect(scheduled.end - scheduled.start).toBe(4);
        });

        it('translates the texts and formats the dates in French', async () => {
            host.locale.set('fr-FR');
            host.labels.set({ task: 'Tâche', durationShort: '{count} j' });
            await render();
            expect(qa('[role="columnheader"]')[0].textContent!.trim()).toBe('Tâche');
            expect(rowOf('Wireframes')!.textContent).toContain('15 déc.');
            expect(rowOf('Wireframes')!.textContent).toContain('6 j');
        });

        it('uses the translation of the configuration', async () => {
            fixture.destroy();
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [TestHost],
                providers: [provideZonelessChangeDetection(), provideExhaustive({ translation: { gantt: { today: "Aujourd'hui" } } })]
            }).compileComponents();
            fixture = TestBed.createComponent(TestHost);
            host = fixture.componentInstance;
            el = fixture.nativeElement.querySelector('p-gantt');
            await render();
            expect(qa('.p-gantt-toolbar-button')[0].textContent!.trim()).toBe("Aujourd'hui");
        });
    });

    describe('large projects', () => {
        it('renders a bounded number of rows and bars for 10,000 tasks quickly', async () => {
            const tasks: GanttTask[] = [];
            const dependencies: GanttDependency[] = [];
            for (let g = 0; g < 1000; g++) {
                tasks.push({ id: `g${g}`, name: `Phase ${g}`, start: '2026-01-05' });
                for (let k = 0; k < 9; k++) {
                    const day = 5 + ((g * 3 + k) % 600);
                    const date = new Date(Date.UTC(2026, 0, day));
                    tasks.push({ id: `g${g}t${k}`, name: `Task ${g}.${k}`, parent: `g${g}`, start: date.toISOString().slice(0, 10), duration: 1 + (k % 5), progress: (k * 10) % 100 });
                    if (k > 0) dependencies.push({ id: `l${g}_${k}`, from: `g${g}t${k - 1}`, to: `g${g}t${k}` });
                }
            }
            const t0 = performance.now();
            host.tasks.set(tasks);
            host.dependencies.set(dependencies);
            await render();
            const elapsed = performance.now() - t0;
            const rows = qa('[role="row"][data-p-index]').length;
            expect(rows).toBeGreaterThan(5);
            expect(rows).toBeLessThan(60);
            expect(qa('.p-gantt-bar').length).toBeLessThan(60);
            expect(grid().getAttribute('aria-rowcount')).toBe('10001');
            // the budget is 150 ms; CI runners are slower
            expect(elapsed).toBeLessThan(1500);
            const viewport = grid();
            viewport.scrollTop = 36 * 5000;
            viewport.dispatchEvent(new Event('scroll'));
            await render();
            const indexes = qa('[role="row"][data-p-index]').map((row) => Number(row.getAttribute('aria-rowindex')));
            expect(Math.min(...indexes)).toBeGreaterThan(4900);
            expect(qa('[role="row"][data-p-index]').length).toBeLessThan(60);
            // the arrow keys stay fast
            gantt.select('g500t3');
            await render();
            const k0 = performance.now();
            grid().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
            fixture.detectChanges();
            const arrow = performance.now() - k0;
            expect(gantt.selectedId()).toBe('g500t4');
            expect(arrow).toBeLessThan(200);
            // a drag frame: preview only, the model is written on release
            gantt.scrollToTask('g500t4');
            await render();
            const bar = el.querySelector('.p-gantt-bar') as HTMLElement;
            const rect = bar.getBoundingClientRect();
            pointer('pointerdown', bar, rect.left + 4, rect.top + 4);
            pointer('pointermove', document, rect.left + 40, rect.top + 4);
            fixture.detectChanges();
            const d0 = performance.now();
            pointer('pointermove', document, rect.left + 80, rect.top + 4);
            fixture.detectChanges();
            const frame = performance.now() - d0;
            const c0 = performance.now();
            pointer('pointerup', document, rect.left + 80, rect.top + 4);
            fixture.detectChanges();
            const commit = performance.now() - c0;
            expect(frame).toBeLessThan(100);
            expect(commit).toBeLessThan(600);
            const s0 = performance.now();
            for (let k = 0; k < 30; k++) {
                viewport.scrollTop += 600;
                viewport.scrollLeft += 100;
                viewport.dispatchEvent(new Event('scroll'));
                fixture.detectChanges();
            }
            const scroll = (performance.now() - s0) / 30;
            expect(scroll).toBeLessThan(100);
            console.log(`gantt perf 10k: scroll frame ${scroll.toFixed(1)} ms, first render ${elapsed.toFixed(1)} ms, arrow ${arrow.toFixed(1)} ms, drag frame ${frame.toFixed(1)} ms, commit with reschedule ${commit.toFixed(1)} ms`);
        });
    });

    describe('regressions', () => {
        const live = () => q('.p-hidden-accessible[aria-live]')!.textContent ?? '';
        const recreate = async (setup: (host: TestHost) => void = () => {}, providers: any[] = []) => {
            fixture.destroy();
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({ imports: [TestHost], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
            fixture = TestBed.createComponent(TestHost);
            host = fixture.componentInstance;
            setup(host);
            el = fixture.nativeElement.querySelector('p-gantt');
            await render();
            gantt = fixture.debugElement.query((debug) => debug.componentInstance instanceof Gantt).componentInstance as Gantt;
            await render();
        };

        it('keeps the successors where they are when a task moves earlier', async () => {
            // Audit follows Stakeholder interviews (SS + 2) on Dec 9, while its own start is Dec 7
            const audit = barOf(indexOf('d2'))!.getBoundingClientRect().left;
            gantt.select('d1');
            await render();
            await key('ArrowLeft', { altKey: true });
            expect(task('d1').start).toBe('2026-12-04');
            expect(gantt.schedule().get('d2')!.start).toBe(gantt.dayOf('2026-12-09'));
            expect(barOf(indexOf('d2'))!.getBoundingClientRect().left).toBeCloseTo(audit, 0);
            expect(host.changes.filter((change) => change.task.id === 'd2').every((change) => change.task.start === '2026-12-09')).toBe(true);
        });

        it('keeps the same days on the screen when the timeline grows at its start', async () => {
            const wireframes = barOf(indexOf('s1'))!.getBoundingClientRect().left;
            const before = grid().scrollLeft;
            gantt.select('d1');
            await render();
            await key('ArrowLeft', { altKey: true });
            await render();
            expect(grid().scrollLeft).toBeGreaterThan(before);
            expect(barOf(indexOf('s1'))!.getBoundingClientRect().left).toBeCloseTo(wireframes, 0);
        });

        it('links from the start of a summary without a false cycle', async () => {
            expect(gantt.createDependency('s', 'b2', 'SS')).toBe(true);
            expect(gantt.createDependency('b2', 's3')).toBe(true);
            expect(gantt.schedule().cycle).toBeNull();
        });

        it('pins a read-only task, draws the broken dependency and says so', async () => {
            host.tasks.update((tasks) => tasks.map((t) => (t.id === 's2' ? { ...t, readonly: true } : t)));
            await render();
            expect(qa('[data-p-broken]').length).toBe(0);
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            expect(task('s1').start).toBe('2026-12-16');
            expect(task('s2').start).toBe('2026-12-23');
            expect(host.changes.some((change) => change.task.id === 's2')).toBe(false);
            const broken = qa('[data-p-broken]');
            expect(broken.length).toBe(1);
            expect(broken[0].classList).toContain('p-gantt-link-broken');
            await flush(300);
            expect(live()).toContain('Visual design is read-only and keeps its dates: a dependency is not met');
            gantt.select('s2');
            await render();
            expect(gantt.activeDescription()).toContain('A dependency is not met');
        });

        it('hands the selection to a summary collapsed with its chevron', async () => {
            gantt.select('b2');
            await render();
            (rowOf('Build')!.querySelector('[data-p-toggler]') as HTMLElement).click();
            await render();
            expect(gantt.selectedId()).toBe('b');
            expect(grid().getAttribute('aria-activedescendant')).toBe(rowOf('Build')!.id);
            expect(q('.p-gantt-status-name')!.textContent).toBe('Build');
        });

        it('emits expandedChange for expandAll, collapseAll and the revealed ancestors', async () => {
            host.expansions = [];
            gantt.collapseAll();
            expect(host.expansions.map((e) => `${e.task.id}:${e.expanded}`)).toEqual(['d:false', 's:false', 'b:false']);
            host.expansions = [];
            gantt.select('b3');
            expect(host.expansions.map((e) => `${e.task.id}:${e.expanded}`)).toEqual(['b:true']);
            host.expansions = [];
            gantt.scrollToTask('s2');
            expect(host.expansions.map((e) => `${e.task.id}:${e.expanded}`)).toEqual(['s:true']);
            host.expansions = [];
            gantt.expandAll();
            expect(host.expansions.map((e) => `${e.task.id}:${e.expanded}`)).toEqual(['d:true']);
        });

        it('says in the dialog that a listener cancelled the dependency', async () => {
            await key('ArrowDown'); // something else in the live region first
            host.preventCreate = true;
            gantt.openLinkDialog(indexOf('b2'));
            gantt.patchLinkDialog({ to: 'b1' });
            gantt.confirmLinkDialog();
            await render();
            expect(gantt.linkDialog()!.error).toBe('Dependency cancelled');
            gantt.closeLinkDialog();
        });

        it('clears the history when the tasks or the dependencies come from outside', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            await render();
            expect(gantt.canUndo()).toBe(true);
            host.tasks.set(relaunchTasks());
            await render();
            expect(gantt.canUndo()).toBe(false);
            await key('ArrowRight', { altKey: true });
            await render();
            expect(gantt.canUndo()).toBe(true);
            host.dependencies.set(relaunchDependencies());
            await render();
            expect(gantt.canUndo()).toBe(false);
        });

        it('undoes nothing in a read-only chart', async () => {
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            host.readonly.set(true);
            await render();
            await key('z', { ctrlKey: true });
            gantt.undo();
            await render();
            expect(task('s1').start).toBe('2026-12-16');
            expect(gantt.canUndo()).toBe(false);
            host.readonly.set(false);
            await render();
            expect(gantt.canUndo()).toBe(true);
        });

        it('shows a milestone on a day off on its own day and moves it from there', async () => {
            host.dependencies.set([]);
            host.tasks.set([
                { id: 'x', name: 'Work', start: '2026-12-07', duration: 3 },
                { id: 'm', name: 'Gate', start: '2026-12-12', type: 'milestone' }
            ]);
            await render();
            expect(gantt.schedule().get('m')!.start).toBe(gantt.dayOf('2026-12-12'));
            expect(rowOf('Gate')!.textContent).toContain('Dec 12');
            gantt.select('m');
            await render();
            await key('ArrowLeft', { altKey: true });
            expect(task('m').start).toBe('2026-12-11');
            await key('ArrowRight', { altKey: true });
            expect(task('m').start).toBe('2026-12-14');
        });

        it('removes the splitter listeners when destroyed', async () => {
            const splitter = q('[role="separator"]')!;
            const width = host.listWidth();
            pointer('pointerdown', splitter, 400, 10);
            fixture.destroy();
            pointer('pointermove', document, 480, 10);
            expect(host.listWidth()).toBe(width);
            pointer('pointerup', document, 480, 10);
        });

        it('reads the direction once and when a dir attribute changes', async () => {
            expect(gantt.rtl()).toBe(false);
            host.dir.set('rtl');
            await render();
            await flush();
            expect(gantt.rtl()).toBe(true);
            fixture.detectChanges();
            expect(q('.p-gantt-links')!.style.transform).toBe('scaleX(-1)');
            host.dir.set('ltr');
            await render();
            await flush();
            expect(gantt.rtl()).toBe(false);
        });

        it('scrolls the whole way to a task in a collapsed phase of a large plan', async () => {
            const tasks: GanttTask[] = [];
            for (let p = 0; p < 1000; p++) {
                tasks.push({ id: `p${p}`, name: `Phase ${p}`, start: '2026-01-05', expanded: p < 20 });
                for (let k = 0; k < 9; k++) tasks.push({ id: `p${p}t${k}`, name: `Item ${p}.${k}`, parent: `p${p}`, start: '2026-01-05', duration: 2 });
            }
            host.dependencies.set([]);
            host.tasks.set(tasks);
            await render();
            gantt.scrollToTask('p999t8');
            await render();
            await flush(50);
            const row = rowOf('Item 999.8');
            expect(row).not.toBeNull();
            const viewport = grid().getBoundingClientRect();
            const rect = row!.getBoundingClientRect();
            expect(rect.top).toBeGreaterThanOrEqual(viewport.top);
            expect(rect.bottom).toBeLessThanOrEqual(viewport.bottom + 1);
            gantt.collapseAll();
            await render();
            gantt.select('p998t8');
            await render();
            await flush(50);
            const selected = rowOf('Item 998.8')!.getBoundingClientRect();
            expect(selected.bottom).toBeLessThanOrEqual(grid().getBoundingClientRect().bottom + 1);
        });

        it('gives dates in the display zone of the adapter, and calendar days to Excel', async () => {
            await recreate(() => {}, [provideNativeDateAdapter({ zone: 'utc' })]);
            expect(gantt.dateFromDay(gantt.dayOf('2026-12-07')).getTime()).toBe(Date.UTC(2026, 11, 7));
            const rows = gantt.toXlsxSheet().rows as any[];
            expect(rows[1][2].value).toBe('2026-12-07');
        });

        it('scrolls the start of the project into view on the first render', async () => {
            const viewport = grid().getBoundingClientRect();
            const bar = barOf(indexOf('d1'))!.getBoundingClientRect();
            expect(grid().scrollLeft).toBeGreaterThan(0);
            expect(bar.left).toBeGreaterThan(viewport.left + host.listWidth());
            expect(bar.left).toBeLessThan(viewport.left + host.listWidth() + 120);
        });

        it('fits the default width of the list to a narrow chart', async () => {
            await recreate((h) => h.listWidth.set(420));
            expect(host.listWidth()).toBe(396);
            expect(q('[role="separator"]')!.getAttribute('aria-valuenow')).toBe('396');
        });

        it('gives the full name of a task as the title of its cell', () => {
            const cell = rowOf('Stakeholder interviews')!.querySelector('.p-gantt-cell-text')!;
            expect(cell.getAttribute('title')).toBe('Stakeholder interviews');
            expect(rowOf('Stakeholder interviews')!.querySelectorAll('[title]').length).toBe(1);
        });

        it('isolates the date and the week number of the header cells', async () => {
            host.locale.set('ar');
            host.dir.set('rtl');
            await render();
            const cell = qa('.p-gantt-scale-cell').find((c) => c.querySelector('.p-gantt-week-number'))!;
            expect(cell.querySelectorAll('bdi').length).toBe(2);
            expect(cell.querySelector('.p-gantt-week-number')!.tagName).toBe('BDI');
        });

        it('puts a label that does not fit at the end of the timeline before its bar', async () => {
            host.viewMode.set('day');
            host.dependencies.set([]);
            host.tasks.set([
                { id: 'a', name: 'Design', start: '2026-12-07', duration: 6 },
                { id: 'b', name: 'Development of the new website, with its content and its tests', start: '2026-12-21', duration: 1 }
            ]);
            await render();
            const labels = qa('.p-gantt-label');
            const last = labels.find((label) => label.textContent!.includes('Development'))!;
            expect(last.hasAttribute('data-p-label-before')).toBe(true);
            const bar = barOf(1)!.getBoundingClientRect();
            expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(bar.left);
            expect(labels.find((label) => label.textContent === 'Design')!.hasAttribute('data-p-label-before')).toBe(false);
        });
    });

    describe('pass-through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            host.pt.set({ root: { 'data-test': 'root' }, toolbar: { class: 'my-toolbar' }, row: { 'data-row': 'yes' }, bar: { class: 'my-bar' }, statusBar: { 'data-status': 'on' }, splitter: { 'data-split': '1' } } as any);
            await render();
            expect(el.getAttribute('data-test')).toBe('root');
            expect(q('.my-toolbar')).not.toBeNull();
            expect(q('[data-row="yes"]')).not.toBeNull();
            expect(q('.my-bar')).not.toBeNull();
            expect(q('[data-status="on"]')).not.toBeNull();
            expect(q('[data-split="1"]')).not.toBeNull();
        });

        it('renders without classes in unstyled mode and keeps working', async () => {
            host.unstyled.set(true);
            await render();
            expect(el.classList).not.toContain('p-gantt');
            expect(q('.p-gantt-bar')).toBeNull();
            expect(qa('[role="row"][data-p-index]').length).toBe(13);
            gantt.select('s1');
            await render();
            await key('ArrowRight', { altKey: true });
            expect(task('s1').start).toBe('2026-12-16');
        });

        it('disables everything', async () => {
            host.disabled.set(true);
            await render();
            expect(grid().getAttribute('tabindex')).toBe('-1');
            expect(grid().getAttribute('aria-disabled')).toBe('true');
            await key('ArrowDown');
            expect(gantt.selectedId()).toBeNull();
            expect(qa('.p-gantt-toolbar-button').every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
        });

        it('has default labels for every text', () => {
            expect(Object.keys(GANTT_DEFAULT_LABELS).length).toBeGreaterThan(60);
            expect(gantt.texts().dependencyTypes.FS).toBe('Finish to start');
        });

        it('applies the theme of the presets', async () => {
            fixture.destroy();
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [TestHost],
                providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset: Aura } })]
            }).compileComponents();
            fixture = TestBed.createComponent(TestHost);
            el = fixture.nativeElement.querySelector('p-gantt');
            await render();
            const bar = el.querySelector('.p-gantt-bar') as HTMLElement;
            expect(bar.getBoundingClientRect().height).toBe(18);
        });
    });
});

@Component({
    standalone: true,
    imports: [Gantt],
    template: `<p-gantt [tasks]="tasks" [dependencies]="dependencies" [showCriticalPath]="true" todayDate="2026-12-18" locale="en-US" style="width: 1100px" />`
})
class ContrastHost {
    tasks = relaunchTasks();
    dependencies = relaunchDependencies();
}

describe('Gantt contrast', () => {
    const presets = { Aura, Lara, Nora, Material };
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

    afterEach(() => document.documentElement.classList.remove('gantt-dark'));

    for (const [name, preset] of Object.entries(presets)) {
        for (const mode of ['light', 'dark']) {
            it(`keeps the texts at 4.5:1 and the shapes at 3:1 in ${name} ${mode}`, async () => {
                TestBed.resetTestingModule();
                TestBed.configureTestingModule({
                    imports: [ContrastHost],
                    providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset, options: { darkModeSelector: '.gantt-dark' } } })]
                });
                document.documentElement.classList.toggle('gantt-dark', mode === 'dark');
                const fixture = TestBed.createComponent(ContrastHost);
                fixture.detectChanges();
                await fixture.whenStable();
                await flush();
                fixture.detectChanges();
                const root = fixture.nativeElement.querySelector('.p-gantt') as HTMLElement;
                const gantt = fixture.debugElement.query((debug) => debug.componentInstance instanceof Gantt).componentInstance as Gantt;
                gantt.select('s1');
                fixture.detectChanges();
                await flush();
                fixture.detectChanges();
                const page = mode === 'dark' ? '#000000' : '#ffffff';
                const backgroundsOf = (element: Element) => {
                    const backgrounds: string[] = [];
                    for (let node: Element | null = element; node && node !== document.documentElement; node = node.parentElement) backgrounds.unshift(getComputedStyle(node).backgroundColor);
                    return backgrounds;
                };
                const check = (element: Element | null, label: string, ratio = 4.5) => {
                    expect(element, label).not.toBeNull();
                    const backgrounds = backgroundsOf(element!);
                    const background = composite(page, ...backgrounds);
                    const text = composite(page, ...backgrounds, getComputedStyle(element!).color);
                    expect(contrast(text, background), `${label} ${getComputedStyle(element!).color} on ${backgrounds.join(' / ')}`).toBeGreaterThanOrEqual(ratio);
                };
                const checkFill = (element: Element | null, label: string, property: 'backgroundColor' | 'borderInlineStartColor' = 'backgroundColor') => {
                    expect(element, label).not.toBeNull();
                    const backgrounds = backgroundsOf(element!.parentElement!);
                    const background = composite(page, ...backgrounds);
                    const fill = composite(page, ...backgrounds, getComputedStyle(element!)[property]);
                    expect(contrast(fill, background), `${label} ${getComputedStyle(element!)[property]} on ${backgrounds.join(' / ')}`).toBeGreaterThanOrEqual(3);
                };
                check(root.querySelector('.p-gantt-row:not(.p-gantt-row-selected) .p-gantt-cell:not(.p-gantt-cell-muted) .p-gantt-cell-text'), 'task name');
                check(root.querySelector('.p-gantt-row:not(.p-gantt-row-selected) .p-gantt-cell-muted .p-gantt-cell-text'), 'muted cell');
                check(root.querySelector('.p-gantt-row-selected .p-gantt-cell-muted .p-gantt-cell-text'), 'selected muted cell');
                check(root.querySelector('.p-gantt-column-header'), 'column header');
                check(root.querySelector('.p-gantt-scale-cell-top'), 'month header');
                check(root.querySelector('.p-gantt-scale-row-bottom .p-gantt-scale-cell'), 'week header');
                check(root.querySelector('.p-gantt-week-number'), 'week number');
                check(root.querySelector('.p-gantt-label'), 'bar label');
                check(root.querySelector('.p-gantt-status-bar .p-gantt-status-name'), 'status name');
                check(root.querySelector('.p-gantt-status-critical'), 'critical status');
                check(root.querySelector('.p-gantt-status-hint'), 'status hint');
                check(root.querySelector('.p-gantt-toolbar-button'), 'toolbar button');
                checkFill(root.querySelector('.p-gantt-bar-critical .p-gantt-progress'), 'critical progress');
                checkFill(root.querySelector('.p-gantt-bar:not(.p-gantt-bar-critical) .p-gantt-progress'), 'progress');
                checkFill(root.querySelector('.p-gantt-today'), 'today line');
                fixture.destroy();
            });
        }
    }
});
