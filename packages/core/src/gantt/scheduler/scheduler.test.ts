import { describe, expect, it } from 'vitest';
import { ganttLocaleWeekend, ganttLocaleWorkingDays, GanttWorkCalendar } from './calendar';
import { ganttDateFromDay, ganttDayFromDate, ganttDayNumber, ganttDayParts, ganttWeekday } from './days';
import { findGanttCycle, GanttScheduleLink, GanttScheduleTask, scheduleGantt } from './scheduler';

const day = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return ganttDayNumber(y, m, d);
};
const iso = (n: number) => {
    const { year, month, day } = ganttDayParts(n);
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

/** Brute force reference: the working days between two days, one by one. */
function bruteWorking(workingDays: number[], holidays: number[], from: number, to: number): number[] {
    const result: number[] = [];
    for (let d = from; d <= to; d++) if (workingDays.includes(ganttWeekday(d)) && !holidays.includes(d)) result.push(d);
    return result;
}

/** The "Website relaunch" project of the documentation, from Monday 7 December 2026. */
function relaunch(): { tasks: GanttScheduleTask[]; links: GanttScheduleLink[] } {
    const start = day('2026-12-07');
    return {
        tasks: [
            { id: 'd', start },
            { id: 'd1', parent: 'd', start, duration: 5, progress: 100 },
            { id: 'd2', parent: 'd', start, duration: 4, progress: 100 },
            { id: 'd3', parent: 'd', start, milestone: true, progress: 100 },
            { id: 's', start },
            { id: 's1', parent: 's', start, duration: 6, progress: 60 },
            { id: 's2', parent: 's', start, duration: 8 },
            { id: 's3', parent: 's', start, milestone: true },
            { id: 'b', start },
            { id: 'b1', parent: 'b', start, duration: 12 },
            { id: 'b2', parent: 'b', start, duration: 7, progress: 40 },
            { id: 'b3', parent: 'b', start, duration: 5 },
            { id: 'L', start, milestone: true }
        ],
        links: [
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
        ]
    };
}

describe('gantt days', () => {
    it('numbers the days from 1970-01-01', () => {
        expect(ganttDayNumber(1970, 1, 1)).toBe(0);
        expect(ganttDayNumber(1969, 12, 31)).toBe(-1);
        expect(iso(day('2026-12-07'))).toBe('2026-12-07');
        expect(ganttDayNumber(2026, 12, 32)).toBe(day('2027-01-01'));
        expect(ganttDayNumber(2028, 2, 29) - ganttDayNumber(2028, 2, 28)).toBe(1);
    });

    it('gives the day of the week', () => {
        expect(ganttWeekday(0)).toBe(4); // Thursday
        expect(ganttWeekday(day('2026-12-07'))).toBe(1); // Monday
        expect(ganttWeekday(-1)).toBe(3);
    });

    it('converts local dates both ways', () => {
        const date = new Date(2026, 11, 7, 15, 30);
        expect(iso(ganttDayFromDate(date))).toBe('2026-12-07');
        const back = ganttDateFromDay(day('2026-03-29'));
        expect([back.getFullYear(), back.getMonth(), back.getDate(), back.getHours()]).toEqual([2026, 2, 29, 0]);
    });
});

describe('GanttWorkCalendar', () => {
    it('counts Monday to Friday by default', () => {
        const calendar = new GanttWorkCalendar();
        const monday = day('2026-12-07');
        expect(calendar.isWorkingDay(monday)).toBe(true);
        expect(calendar.isWorkingDay(monday + 5)).toBe(false);
        expect(calendar.workingDaysBetween(monday, monday + 6)).toBe(5);
        expect(calendar.workingDaysBetween(monday, monday + 13)).toBe(10);
        expect(iso(calendar.addWorkingDays(monday, 5))).toBe('2026-12-14');
        expect(iso(calendar.addWorkingDays(monday + 5, 0))).toBe('2026-12-14');
        expect(iso(calendar.addWorkingDays(monday, -1))).toBe('2026-12-04');
        expect(iso(calendar.nextWorkingDay(monday + 5))).toBe('2026-12-14');
        expect(iso(calendar.previousWorkingDay(monday + 6))).toBe('2026-12-11');
        expect(calendar.workingDaysBetween(monday + 3, monday)).toBe(0);
    });

    it('matches a day by day count for random calendars and holidays', () => {
        let seed = 7;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let round = 0; round < 40; round++) {
            const workingDays = [0, 1, 2, 3, 4, 5, 6].filter(() => random() < 0.7);
            if (!workingDays.length || workingDays.length === 7) continue;
            const base = day('2026-01-01') + Math.floor(random() * 2000) - 1000;
            const holidays = Array.from({ length: Math.floor(random() * 12) }, () => base + Math.floor(random() * 120));
            const calendar = new GanttWorkCalendar({ workingDays, holidays });
            const reference = bruteWorking(workingDays, holidays, base - 10, base + 200);
            const origin = calendar.boundary(reference[0]);
            reference.forEach((d, k) => {
                expect(calendar.boundary(d)).toBe(origin + k);
                expect(calendar.dayAt(origin + k)).toBe(d);
                expect(calendar.isWorkingDay(d)).toBe(true);
            });
            for (let d = base; d < base + 150; d++) {
                const next = reference.find((w) => w >= d)!;
                expect(calendar.nextWorkingDay(d)).toBe(next);
                expect(calendar.isWorkingDay(d)).toBe(next === d);
                expect(calendar.workingDaysBetween(base, d)).toBe(reference.filter((w) => w >= base && w <= d).length);
            }
        }
    });

    it('works with a Friday and Saturday weekend', () => {
        const calendar = new GanttWorkCalendar({ workingDays: [0, 1, 2, 3, 4] });
        const sunday = day('2026-12-06');
        expect(calendar.isWorkingDay(sunday)).toBe(true);
        expect(calendar.isWorkingDay(sunday + 5)).toBe(false); // Friday
        expect(iso(calendar.addWorkingDays(sunday, 5))).toBe('2026-12-13');
    });

    it('skips holidays and ignores the ones on a weekend', () => {
        const christmas = day('2026-12-25'); // a Friday
        const calendar = new GanttWorkCalendar({ holidays: [christmas, christmas, day('2026-12-26'), day('2027-01-01')] });
        expect(calendar.isWorkingDay(christmas)).toBe(false);
        expect(calendar.isHoliday(day('2026-12-26'))).toBe(false); // a Saturday, not worked anyway
        expect(calendar.workingDaysBetween(day('2026-12-21'), day('2027-01-03'))).toBe(8);
        expect(iso(calendar.addWorkingDays(day('2026-12-24'), 1))).toBe('2026-12-28');
    });

    it('counts calendar days', () => {
        const calendar = new GanttWorkCalendar({ calendarDays: true, holidays: [day('2026-12-25')] });
        expect(calendar.isWorkingDay(day('2026-12-26'))).toBe(true);
        expect(calendar.isWorkingDay(day('2026-12-25'))).toBe(true);
        expect(calendar.workingDaysBetween(day('2026-12-21'), day('2026-12-27'))).toBe(7);
        // no working day at all falls back to calendar days
        expect(new GanttWorkCalendar({ workingDays: [] }).calendarDays).toBe(true);
    });

    it('takes constant time over long ranges', () => {
        const holidays = Array.from({ length: 2000 }, (_, k) => day('2000-01-03') + k * 7);
        const calendar = new GanttWorkCalendar({ holidays });
        const t0 = performance.now();
        let sum = 0;
        for (let k = 0; k < 100_000; k++) sum += calendar.addWorkingDays(day('2000-01-01') + (k % 9000), 3000);
        expect(sum).toBeGreaterThan(0);
        expect(performance.now() - t0).toBeLessThan(500);
    });
});

describe('locale weekend', () => {
    it('reads the weekend of the locale', () => {
        expect(ganttLocaleWeekend('fr-FR').sort()).toEqual([0, 6]);
        expect(ganttLocaleWeekend('en-US').sort()).toEqual([0, 6]);
        expect(ganttLocaleWeekend('ar-EG').sort()).toEqual([5, 6]);
        expect(ganttLocaleWeekend('ar').sort()).toEqual([5, 6]);
        expect(ganttLocaleWorkingDays('ar-SA')).toEqual([0, 1, 2, 3, 4]);
        expect(ganttLocaleWorkingDays('de')).toEqual([1, 2, 3, 4, 5]);
        expect(ganttLocaleWeekend('not a locale!')).toEqual([6, 0]);
    });
});

describe('scheduleGantt', () => {
    it('schedules the relaunch project', () => {
        const { tasks, links } = relaunch();
        const result = scheduleGantt(tasks, links);
        const dates = (id: string) => [iso(result.get(id)!.start), iso(result.get(id)!.end)];
        expect(result.cycle).toBeNull();
        expect(dates('d1')).toEqual(['2026-12-07', '2026-12-11']);
        expect(dates('d2')).toEqual(['2026-12-09', '2026-12-14']);
        expect(dates('d3')).toEqual(['2026-12-14', '2026-12-14']);
        expect(dates('s1')).toEqual(['2026-12-15', '2026-12-22']);
        expect(dates('s2')).toEqual(['2026-12-23', '2027-01-01']);
        expect(dates('s3')).toEqual(['2027-01-01', '2027-01-01']);
        expect(dates('b1')).toEqual(['2027-01-04', '2027-01-19']);
        expect(dates('b2')).toEqual(['2026-12-15', '2026-12-23']);
        expect(dates('L')).toEqual(['2027-01-26', '2027-01-26']);
        expect(dates('d')).toEqual(['2026-12-07', '2026-12-14']);
        expect(dates('b')).toEqual(['2026-12-15', '2027-01-26']);
        expect(iso(result.projectStart)).toBe('2026-12-07');
        expect(iso(result.projectEnd)).toBe('2027-01-26');
        expect(result.get('d')!.summary).toBe(true);
        expect(result.get('d3')!.duration).toBe(0);
        expect(result.get('s1')!.moved).toBe(true);
        expect(result.get('d1')!.moved).toBe(false);
    });

    it('computes the slack and the critical path', () => {
        const { tasks, links } = relaunch();
        const result = scheduleGantt(tasks, links);
        const critical = tasks.filter((task) => result.get(task.id)!.critical).map((task) => task.id);
        expect(critical).toEqual(['d1', 'd2', 'd3', 's1', 's2', 's3', 'b1', 'b3', 'L']);
        expect(result.get('b2')!.slack).toBe(19);
        expect(result.get('b')!.slack).toBe(0);
        expect(result.get('b')!.critical).toBe(false); // summaries are never marked
    });

    it('rolls the progress up, weighted by duration', () => {
        const { tasks, links } = relaunch();
        const result = scheduleGantt(tasks, links);
        expect(result.get('d')!.progress).toBe(100);
        expect(result.get('s')!.progress).toBeCloseTo((6 * 60) / 14);
        expect(result.get('b')!.progress).toBeCloseTo((7 * 40) / 24);
    });

    it('applies the four types of dependency with lags and leads', () => {
        const monday = day('2026-12-07');
        const base: GanttScheduleTask[] = [
            { id: 'a', start: monday, duration: 3 },
            { id: 'b', start: monday, duration: 2 }
        ];
        const run = (type: 'FS' | 'SS' | 'FF' | 'SF', lag = 0) => {
            const b = scheduleGantt(base, [{ from: 'a', to: 'b', type, lag }]).get('b')!;
            return [iso(b.start), iso(b.end)];
        };
        expect(run('FS')).toEqual(['2026-12-10', '2026-12-11']);
        expect(run('FS', 2)).toEqual(['2026-12-14', '2026-12-15']);
        expect(run('FS', -1)).toEqual(['2026-12-09', '2026-12-10']);
        expect(run('SS')).toEqual(['2026-12-07', '2026-12-08']);
        expect(run('SS', 1)).toEqual(['2026-12-08', '2026-12-09']);
        expect(run('FF')).toEqual(['2026-12-08', '2026-12-09']);
        expect(run('FF', 3)).toEqual(['2026-12-11', '2026-12-14']);
        expect(run('SF', 4)).toEqual(['2026-12-09', '2026-12-10']);
        expect(run('SF')).toEqual(['2026-12-07', '2026-12-08']); // already finishes after the start of a
    });

    it('pushes successors forward but never pulls them back', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [
            { id: 'a', start: monday, duration: 2 },
            { id: 'b', start: monday + 14, duration: 2 }
        ];
        const result = scheduleGantt(tasks, [{ from: 'a', to: 'b' }]);
        expect(iso(result.get('b')!.start)).toBe('2026-12-21');
        expect(result.get('b')!.moved).toBe(false);
        expect(result.get('a')!.slack).toBe(8);
    });

    it('keeps the dates when automatic scheduling is off, with a negative slack', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [
            { id: 'a', start: monday, duration: 5 },
            { id: 'b', start: monday, duration: 2 }
        ];
        const result = scheduleGantt(tasks, [{ from: 'a', to: 'b' }], { autoSchedule: false });
        expect(iso(result.get('b')!.start)).toBe('2026-12-07');
        expect(result.get('a')!.slack).toBe(-2);
        expect(result.get('a')!.critical).toBe(true);
    });

    it('reads the end date when there is no duration, and snaps the start to a working day', () => {
        const saturday = day('2026-12-12');
        const result = scheduleGantt([
            { id: 'a', start: saturday, end: day('2026-12-18') },
            { id: 'b', start: day('2026-12-07') },
            { id: 'm', start: saturday, milestone: true }
        ]);
        expect(iso(result.get('a')!.start)).toBe('2026-12-14');
        expect(result.get('a')!.duration).toBe(5);
        expect(result.get('b')!.duration).toBe(1);
        expect(iso(result.get('m')!.start)).toBe('2026-12-12'); // a milestone keeps its own day
        expect(result.get('m')!.moved).toBe(false);
    });

    it('moves a milestone pushed by a dependency to the end of a working day', () => {
        const monday = day('2026-12-07');
        const result = scheduleGantt(
            [
                { id: 'a', start: monday, duration: 3 },
                { id: 'm', start: day('2026-12-06'), milestone: true }
            ],
            [{ from: 'a', to: 'm' }]
        );
        expect(iso(result.get('m')!.start)).toBe('2026-12-09');
        expect(result.get('m')!.moved).toBe(true);
    });

    it('starts SS and SF dependencies at the start of a summary, without a false cycle', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [
            { id: 'B', start: monday },
            { id: 'B1', parent: 'B', start: monday, duration: 2 },
            { id: 'B2', parent: 'B', start: monday, duration: 2 },
            { id: 'T', start: monday, duration: 1 }
        ];
        const links: GanttScheduleLink[] = [
            { id: 'l1', from: 'B', to: 'T', type: 'SS' },
            { id: 'l2', from: 'T', to: 'B2', type: 'FS' }
        ];
        const result = scheduleGantt(tasks, links);
        expect(result.cycle).toBeNull();
        expect(result.ignoredLinks).toEqual([]);
        expect(iso(result.get('T')!.start)).toBe('2026-12-07');
        expect(iso(result.get('B2')!.start)).toBe('2026-12-08');
        expect(findGanttCycle(tasks, links)).toBeNull();
        expect(findGanttCycle(tasks, [links[0], { from: 'T', to: 'B2', type: 'SF', lag: 2 }])).toBeNull();
        // SF from a summary also waits for its first child only
        const sf = scheduleGantt(tasks, [{ from: 'B', to: 'T', type: 'SF', lag: 2 }]);
        expect(iso(sf.get('T')!.end)).toBe('2026-12-08');
        // a real cycle through a summary is still reported
        expect(findGanttCycle(tasks, [links[0], { from: 'T', to: 'B' }])).toEqual(expect.arrayContaining(['B', 'T']));
    });

    it('takes the start of a summary from the children that do not follow it', () => {
        const monday = day('2026-12-07');
        const result = scheduleGantt(
            [
                { id: 'X', start: monday, duration: 3 },
                { id: 'B', start: monday },
                { id: 'B1', parent: 'B', start: monday, duration: 2 },
                { id: 'B2', parent: 'B', start: monday + 1, duration: 2 },
                { id: 'T', start: monday, duration: 1 }
            ],
            [
                { from: 'X', to: 'B1' },
                { from: 'B', to: 'T', type: 'SS', lag: 1 }
            ]
        );
        expect(iso(result.get('B1')!.start)).toBe('2026-12-10');
        expect(iso(result.get('T')!.start)).toBe('2026-12-09'); // B starts with B2 on the 8th
        expect(result.cycle).toBeNull();
    });

    it('keeps a pinned task on its own dates and breaks the dependency', () => {
        const monday = day('2026-12-07');
        const result = scheduleGantt(
            [
                { id: 'a', start: monday, duration: 3 },
                { id: 'b', start: monday, duration: 2, pinned: true },
                { id: 'c', start: monday, duration: 1 }
            ],
            [
                { from: 'a', to: 'b' },
                { from: 'b', to: 'c' }
            ]
        );
        expect(iso(result.get('b')!.start)).toBe('2026-12-07');
        expect(result.get('b')!.moved).toBe(false);
        expect(result.get('a')!.slack).toBeLessThan(0);
        expect(iso(result.get('c')!.start)).toBe('2026-12-09'); // c follows b where it stays
    });

    it('constrains every task of a summary successor, and links from a summary start at its ends', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [
            { id: 'pre', start: monday, duration: 3 },
            { id: 'group', start: monday },
            { id: 'g1', parent: 'group', start: monday, duration: 2 },
            { id: 'g2', parent: 'group', start: monday + 1, duration: 4 },
            { id: 'next', start: monday, duration: 1 },
            { id: 'ss', start: monday, duration: 1 }
        ];
        const result = scheduleGantt(tasks, [
            { from: 'pre', to: 'group' },
            { from: 'group', to: 'next' },
            { from: 'group', to: 'ss', type: 'SS', lag: 1 }
        ]);
        expect(iso(result.get('g1')!.start)).toBe('2026-12-10');
        expect(iso(result.get('g2')!.start)).toBe('2026-12-10');
        expect(iso(result.get('group')!.end)).toBe('2026-12-15');
        expect(iso(result.get('next')!.start)).toBe('2026-12-16');
        expect(iso(result.get('ss')!.start)).toBe('2026-12-11');
        expect(result.get('g2')!.critical).toBe(true);
        expect(result.get('g1')!.slack).toBe(2);
    });

    it('rolls nested summaries up', () => {
        const monday = day('2026-12-07');
        const result = scheduleGantt([
            { id: 'top', start: monday },
            { id: 'mid', parent: 'top', start: monday },
            { id: 'leaf', parent: 'mid', start: monday + 7, duration: 3, progress: 50 },
            { id: 'other', parent: 'top', start: monday, duration: 1, progress: 100 }
        ]);
        expect(iso(result.get('top')!.start)).toBe('2026-12-07');
        expect(iso(result.get('top')!.end)).toBe('2026-12-16');
        expect(iso(result.get('mid')!.start)).toBe('2026-12-14');
        expect(result.get('top')!.progress).toBeCloseTo((3 * 50 + 100) / 4);
    });

    it('reports a cycle and ignores its dependencies', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [
            { id: 'a', start: monday, duration: 2 },
            { id: 'b', start: monday, duration: 2 },
            { id: 'c', start: monday, duration: 2 },
            { id: 'z', start: monday, duration: 2 }
        ];
        const result = scheduleGantt(tasks, [
            { id: 'ab', from: 'a', to: 'b' },
            { id: 'bc', from: 'b', to: 'c' },
            { id: 'ca', from: 'c', to: 'a' },
            { id: 'cz', from: 'c', to: 'z' }
        ]);
        expect(result.cycle).not.toBeNull();
        expect([...result.cycle!].sort()).toEqual(['a', 'b', 'c']);
        expect(result.ignoredLinks.sort()).toEqual(['ab', 'bc', 'ca']);
        expect(iso(result.get('z')!.start)).toBe('2026-12-09'); // c is not moved, z still follows it
    });

    it('detects cycles through the hierarchy and self links', () => {
        const tasks = [{ id: 'g' }, { id: 'c', parent: 'g' }, { id: 'x' }];
        expect(findGanttCycle(tasks, [{ from: 'g', to: 'c' }])).toEqual(expect.arrayContaining(['g', 'c']));
        expect(findGanttCycle(tasks, [{ from: 'c', to: 'g' }])).toEqual(expect.arrayContaining(['c']));
        expect(findGanttCycle(tasks, [{ from: 'x', to: 'x' }])).toEqual(['x']);
        expect(
            findGanttCycle(tasks, [
                { from: 'x', to: 'g' },
                { from: 'c', to: 'x' }
            ])
        ).not.toBeNull();
        expect(findGanttCycle(tasks, [{ from: 'x', to: 'c' }])).toBeNull();
    });

    it('ignores unknown tasks and breaks parent loops', () => {
        const monday = day('2026-12-07');
        const result = scheduleGantt(
            [
                { id: 'a', parent: 'b', start: monday, duration: 2 },
                { id: 'b', parent: 'a', start: monday, duration: 2 },
                { id: 'c', parent: 'nope', start: monday, duration: 1 }
            ],
            [{ id: 'bad', from: 'zzz', to: 'a' }]
        );
        expect(result.ignoredLinks).toEqual(['bad']);
        expect(result.indexOf('c')).toBe(2);
        expect(result.parents[2]).toBe(-1);
        expect(result.parents[0] === -1 || result.parents[1] === -1).toBe(true);
        expect(result.cycle).toBeNull();
    });

    it('handles an empty project', () => {
        const result = scheduleGantt([]);
        expect(result.size).toBe(0);
        expect(result.projectStart).toBeNaN();
        expect(result.get('x')).toBeUndefined();
    });

    it('schedules a chain of 100,000 tasks without recursion', () => {
        const monday = day('2026-12-07');
        const count = 100_000;
        const tasks: GanttScheduleTask[] = Array.from({ length: count }, (_, k) => ({ id: k, start: monday, duration: 1 }));
        const links: GanttScheduleLink[] = Array.from({ length: count - 1 }, (_, k) => ({ from: k, to: k + 1 }));
        const result = scheduleGantt(tasks, links);
        expect(result.get(count - 1)!.es - result.get(0)!.es).toBe(count - 1);
        expect(result.get(0)!.critical).toBe(true);
    });

    it('reschedules 10,000 tasks quickly', () => {
        const monday = day('2026-12-07');
        const tasks: GanttScheduleTask[] = [];
        const links: GanttScheduleLink[] = [];
        for (let g = 0; g < 1000; g++) {
            tasks.push({ id: `g${g}`, start: monday });
            for (let k = 0; k < 9; k++) {
                tasks.push({ id: `g${g}t${k}`, parent: `g${g}`, start: monday + g, duration: 1 + (k % 4), progress: k * 10 });
                if (k > 0) links.push({ from: `g${g}t${k - 1}`, to: `g${g}t${k}`, type: k % 3 === 0 ? 'SS' : 'FS', lag: k % 2 });
            }
            if (g > 0) links.push({ from: `g${g - 1}`, to: `g${g}t0` });
        }
        scheduleGantt(tasks, links); // warm up
        const t0 = performance.now();
        const result = scheduleGantt(tasks, links);
        const elapsed = performance.now() - t0;
        expect(result.size).toBe(10_000);
        expect(result.cycle).toBeNull();
        // the budget is 50 ms; CI runners are slower
        expect(elapsed).toBeLessThan(300);
    });
});
