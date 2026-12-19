import type { GanttDependencyType, GanttId } from '@exhaustive-ui/core/types/gantt';
import { GanttWorkCalendar } from './calendar';

/**
 * A task given to the scheduler, with its dates as day numbers (see `ganttDayNumber`).
 * @group Interface
 */
export interface GanttScheduleTask {
    id: GanttId;
    /** Identifier of the parent task; a task with children is a summary task. */
    parent?: GanttId | null;
    /** First day of the task, moved to the next working day when it is not worked; the day of a milestone. */
    start: number;
    /** Number of working days. Takes precedence over `end`. */
    duration?: number;
    /** Last day of the task, included, used when `duration` is undefined. */
    end?: number;
    /** A milestone lasts no time: it marks the end of its day. */
    milestone?: boolean;
    /** Percentage done, from 0 to 100. */
    progress?: number;
    /** Whether the task keeps its own dates even when a dependency asks for later ones: the dependency is then broken (negative slack). */
    pinned?: boolean;
}

/**
 * A dependency given to the scheduler.
 * @group Interface
 */
export interface GanttScheduleLink {
    id?: GanttId;
    /** Identifier of the predecessor. */
    from: GanttId;
    /** Identifier of the successor. */
    to: GanttId;
    /** Type of the dependency, `FS` by default. */
    type?: GanttDependencyType;
    /** Delay in working days between the two ends of the dependency; negative for a lead. */
    lag?: number;
}

/**
 * Options of `scheduleGantt`.
 * @group Interface
 */
export interface GanttScheduleOptions {
    /** Working calendar; Monday to Friday by default. */
    calendar?: GanttWorkCalendar;
    /** Whether successors are pushed so that every dependency holds. Tasks are never pulled earlier than their own start. Defaults to true. */
    autoSchedule?: boolean;
}

/**
 * A task after scheduling. Boundaries count working days (see `GanttWorkCalendar`): the task covers the working days from boundary `es` up to,
 * excluding, boundary `ef`.
 * @group Interface
 */
export interface GanttScheduledTask {
    id: GanttId;
    /** Position of the task in the input. */
    index: number;
    /** First day, a day number. */
    start: number;
    /** Last day, included; the day of a milestone. */
    end: number;
    /** Number of working days; 0 for a milestone. */
    duration: number;
    /** Percentage done; for a summary, the average of its tasks weighted by their duration. */
    progress: number;
    /** Whether the task has children. */
    summary: boolean;
    milestone: boolean;
    /** Earliest start boundary. */
    es: number;
    /** Earliest finish boundary. */
    ef: number;
    /** Working days the task can slip without delaying the end of the project or a successor; negative when a dependency is broken. */
    slack: number;
    /** Whether the task is on the critical path: no slack. Always false for summary tasks. */
    critical: boolean;
    /** Whether the scheduler moved the task later than its own start, to honour a dependency. */
    moved: boolean;
}

/**
 * Result of `scheduleGantt`.
 * @group Interface
 */
export interface GanttScheduleResult {
    /** Number of tasks. */
    readonly size: number;
    /** Identifiers of the tasks of a dependency cycle, in order, or null. The dependencies of the cycle are ignored. */
    readonly cycle: GanttId[] | null;
    /** Identifiers of the dependencies that were ignored because they close a cycle or name an unknown task. */
    readonly ignoredLinks: GanttId[];
    /** First day of the project, a day number; NaN when there is no task. */
    readonly projectStart: number;
    /** Last day of the project, included; NaN when there is no task. */
    readonly projectEnd: number;
    /** The scheduled task of an identifier. */
    get(id: GanttId): GanttScheduledTask | undefined;
    /** The scheduled task at a position of the input. */
    at(index: number): GanttScheduledTask;
    /** Position of a task in the input, or -1. */
    indexOf(id: GanttId): number;
    /** Earliest start boundary of each task, by position. */
    readonly es: Float64Array;
    /** Earliest finish boundary of each task, by position. */
    readonly ef: Float64Array;
    /** Slack of each task in working days, by position. */
    readonly slack: Float64Array;
    /** Percentage done of each task, by position. */
    readonly progress: Float64Array;
    /** Position of the parent of each task, -1 for a root task or when the parent is unknown or would make a cycle. */
    readonly parents: Int32Array;
    /** 1 for the tasks with children, by position. */
    readonly summaries: Uint8Array;
    /** 1 for the milestones, by position. */
    readonly milestones: Uint8Array;
}

const LINK_TYPES: Record<GanttDependencyType, number> = { FS: 1, SS: 2, FF: 3, SF: 4 };
const STRUCTURE = 0;
/** From the start of a child to the start of its summary: dropped, rather than a dependency, when it closes a cycle. */
const CHILD_START = 5;

/**
 * Schedules tasks: applies the dependencies (forward pass), rolls summary tasks up from their children, and computes the slack of every task and
 * the critical path (backward pass). Runs in linear time, without recursion: a chain of 100,000 tasks is fine.
 *
 * A dependency to a summary task constrains every task in it; a dependency from a summary task starts at its start or its finish. Dependencies that
 * would make a cycle are reported in `cycle` and ignored.
 * @param tasks - The tasks, in any order; dates as day numbers.
 * @param links - The dependencies.
 * @param options - Calendar and automatic scheduling.
 * @group Functions
 */
export function scheduleGantt(tasks: readonly GanttScheduleTask[], links: readonly GanttScheduleLink[] = [], options: GanttScheduleOptions = {}): GanttScheduleResult {
    const calendar = options.calendar ?? new GanttWorkCalendar();
    const auto = options.autoSchedule !== false;
    const n = tasks.length;
    const index = new Map<GanttId, number>();
    for (let i = 0; i < n; i++) if (!index.has(tasks[i].id)) index.set(tasks[i].id, i);

    // hierarchy, without the parent cycles
    const parents = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
        const parent = tasks[i].parent;
        if (parent === undefined || parent === null) continue;
        const p = index.get(parent);
        if (p !== undefined && p !== i) parents[i] = p;
    }
    breakParentCycles(parents);
    const childCounts = new Int32Array(n);
    for (let i = 0; i < n; i++) if (parents[i] >= 0) childCounts[parents[i]]++;
    const summaries = new Uint8Array(n);
    for (let i = 0; i < n; i++) summaries[i] = childCounts[i] > 0 ? 1 : 0;

    // own dates of the leaves
    const milestones = new Uint8Array(n);
    const durations = new Float64Array(n);
    const ownStart = new Float64Array(n);
    const ownProgress = new Float64Array(n);
    const ownDay = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        const task = tasks[i];
        const start = Number.isFinite(task.start) ? Math.round(task.start) : 0;
        const milestone = !!task.milestone && !summaries[i];
        milestones[i] = milestone ? 1 : 0;
        let duration = 0;
        if (!milestone) {
            if (task.duration !== undefined && task.duration !== null && Number.isFinite(task.duration)) duration = Math.round(task.duration);
            else if (task.end !== undefined && task.end !== null && Number.isFinite(task.end)) duration = calendar.workingDaysBetween(start, Math.round(task.end));
            else duration = 1;
            duration = Math.max(1, duration);
        }
        durations[i] = duration;
        // a milestone marks the end of its day: its boundary follows the last working day on or before it
        ownStart[i] = milestone ? calendar.boundary(start + 1) : calendar.boundary(start);
        ownDay[i] = start;
        ownProgress[i] = clamp(Number(task.progress) || 0, 0, 100);
    }

    // graph: node i is task i (the finish of a summary, rolled up from its children), node n + i the entry of summary i, node 2n + i its start,
    // the earliest start of its children, from which its SS and SF dependencies leave
    const edgeFrom: number[] = [];
    const edgeTo: number[] = [];
    const edgeKind: number[] = [];
    const edgeLag: number[] = [];
    const edgeLink: number[] = [];
    const entry = (i: number) => (summaries[i] ? n + i : i);
    const startNode = (i: number) => (summaries[i] ? 2 * n + i : i);
    for (let i = 0; i < n; i++) {
        if (summaries[i]) pushEdge(n + i, 2 * n + i, STRUCTURE, 0, -1);
        const p = parents[i];
        if (p < 0) continue;
        pushEdge(n + p, entry(i), STRUCTURE, 0, -1);
        pushEdge(i, p, STRUCTURE, 0, -1);
        pushEdge(startNode(i), 2 * n + p, CHILD_START, 0, -1);
    }
    const ignored = new Set<number>();
    for (let l = 0; l < links.length; l++) {
        const link = links[l];
        const from = index.get(link.from);
        const to = index.get(link.to);
        if (from === undefined || to === undefined) {
            ignored.add(l);
            continue;
        }
        const kind = LINK_TYPES[link.type ?? 'FS'] ?? 1;
        // SS and SF leave the start of a summary, FS and FF its finish
        pushEdge(kind === 2 || kind === 4 ? startNode(from) : from, entry(to), kind, Math.round(Number(link.lag) || 0), l);
    }

    function pushEdge(from: number, to: number, kind: number, lag: number, link: number) {
        edgeFrom.push(from);
        edgeTo.push(to);
        edgeKind.push(kind);
        edgeLag.push(lag);
        edgeLink.push(link);
    }

    const nodes = 3 * n;
    const edges = edgeFrom.length;
    const out = csr(nodes, edges, edgeFrom);
    const incoming = csr(nodes, edges, edgeTo);
    const active = new Uint8Array(edges).fill(1);

    // topological order (Kahn), dropping the dependencies of a cycle
    const indegree = new Int32Array(nodes);
    for (let e = 0; e < edges; e++) indegree[edgeTo[e]]++;
    const order = new Int32Array(nodes);
    const placed = new Uint8Array(nodes);
    let head = 0;
    let tail = 0;
    for (let v = 0; v < nodes; v++) if (indegree[v] === 0) order[tail++] = v;
    let cycle: GanttId[] | null = null;
    while (tail < nodes) {
        while (head < tail) {
            const u = order[head++];
            placed[u] = 1;
            for (let k = out.start[u]; k < out.start[u + 1]; k++) {
                const e = out.edges[k];
                if (active[e] && --indegree[edgeTo[e]] === 0) order[tail++] = edgeTo[e];
            }
        }
        if (tail >= nodes) break;
        // a loop through the start of a summary only means that some of its children start after it: they no longer set its start.
        // Otherwise a cycle: report the first one, and ignore the dependencies along it until the order goes on
        const found = findCycle(placed, incoming, edgeFrom, active);
        const soft = found.edges.some((e) => edgeKind[e] === CHILD_START);
        if (!soft) cycle ??= cycleIds(found.nodes, n, tasks);
        let removed = 0;
        for (const e of found.edges) {
            if (edgeKind[e] === STRUCTURE || (soft && edgeKind[e] !== CHILD_START)) continue;
            active[e] = 0;
            removed++;
            if (!soft) ignored.add(edgeLink[e]);
            if (--indegree[edgeTo[e]] === 0) order[tail++] = edgeTo[e];
        }
        if (!removed) break; // cannot happen: the hierarchy alone has no cycle
    }

    // forward pass
    const es = new Float64Array(n);
    const ef = new Float64Array(n);
    const startBound = new Float64Array(nodes).fill(-Infinity);
    const finishBound = new Float64Array(nodes).fill(-Infinity);
    for (let i = 0; i < n; i++) {
        if (summaries[i]) {
            es[i] = Infinity;
            ef[i] = -Infinity;
        }
    }
    // start of every node from which a SS or SF dependency can leave: the task, or the start of a summary
    const nodeStart = new Float64Array(nodes).fill(Infinity);
    const weight = new Float64Array(n);
    const done = new Float64Array(n);
    const milestoneCount = new Float64Array(n);
    const milestoneDone = new Float64Array(n);
    for (let t = 0; t < tail; t++) {
        const u = order[t];
        if (u < n && !summaries[u]) {
            const bound = Math.max(startBound[u], finishBound[u] - durations[u]);
            es[u] = auto && !tasks[u].pinned && bound > ownStart[u] ? bound : ownStart[u];
            ef[u] = es[u] + durations[u];
            nodeStart[u] = es[u];
        } else if (u >= 2 * n && summaries[u - 2 * n] && nodeStart[u] === Infinity) {
            // every child starts after the summary: it starts as early as its constraints and its tasks allow
            nodeStart[u] = Math.max(startBound[u], earliestOwnStart(u - 2 * n));
        }
        for (let k = out.start[u]; k < out.start[u + 1]; k++) {
            const e = out.edges[k];
            if (!active[e]) continue;
            const v = edgeTo[e];
            const kind = edgeKind[e];
            if (kind === CHILD_START) {
                if (nodeStart[u] < nodeStart[v]) nodeStart[v] = nodeStart[u];
                continue;
            }
            if (kind === STRUCTURE) {
                if (u >= n) {
                    // entry of a summary to a child: the constraints of the summary apply to its children
                    if (startBound[u] > startBound[v]) startBound[v] = startBound[u];
                    if (finishBound[u] > finishBound[v]) finishBound[v] = finishBound[u];
                } else {
                    // child to its summary: roll the dates and the progress up
                    if (es[u] < es[v]) es[v] = es[u];
                    if (ef[u] > ef[v]) ef[v] = ef[u];
                    if (summaries[u]) {
                        weight[v] += weight[u];
                        done[v] += done[u];
                        milestoneCount[v] += milestoneCount[u];
                        milestoneDone[v] += milestoneDone[u];
                    } else if (milestones[u]) {
                        milestoneCount[v]++;
                        milestoneDone[v] += ownProgress[u];
                    } else {
                        weight[v] += durations[u];
                        done[v] += durations[u] * ownProgress[u];
                    }
                }
                continue;
            }
            const lag = edgeLag[e];
            if (kind === 1 && ef[u] + lag > startBound[v]) startBound[v] = ef[u] + lag;
            else if (kind === 2 && nodeStart[u] + lag > startBound[v]) startBound[v] = nodeStart[u] + lag;
            else if (kind === 3 && ef[u] + lag > finishBound[v]) finishBound[v] = ef[u] + lag;
            else if (kind === 4 && nodeStart[u] + lag > finishBound[v]) finishBound[v] = nodeStart[u] + lag;
        }
    }

    let ownStarts: Float64Array | undefined;
    /** Earliest own start of the tasks of a summary, computed once for all summaries when first needed. */
    function earliestOwnStart(summary: number): number {
        if (!ownStarts) {
            const min = new Float64Array(n).fill(Infinity);
            for (let i = 0; i < n; i++) {
                if (summaries[i]) continue;
                for (let p = parents[i]; p >= 0 && ownStart[i] < min[p]; p = parents[p]) min[p] = ownStart[i];
            }
            ownStarts = min;
        }
        return ownStarts[summary];
    }

    let projectStartBoundary = Infinity;
    let projectEndBoundary = -Infinity;
    for (let i = 0; i < n; i++) {
        if (summaries[i]) continue;
        if (es[i] < projectStartBoundary) projectStartBoundary = es[i];
        if (ef[i] > projectEndBoundary) projectEndBoundary = ef[i];
    }

    // backward pass: latest start and finish of every node, from its successors
    const lsBound = new Float64Array(nodes).fill(Infinity);
    const lfBound = new Float64Array(nodes).fill(Infinity);
    const latestStart = new Float64Array(nodes).fill(Infinity);
    const latestFinish = new Float64Array(nodes).fill(Infinity);
    const slack = new Float64Array(n);
    for (let t = tail - 1; t >= 0; t--) {
        const u = order[t];
        for (let k = out.start[u]; k < out.start[u + 1]; k++) {
            const e = out.edges[k];
            if (!active[e]) continue;
            const v = edgeTo[e];
            const kind = edgeKind[e];
            const lag = edgeLag[e];
            if (kind === CHILD_START) {
                // a summary starts with its first child
                if (nodeStart[u] === nodeStart[v] && lsBound[v] < lsBound[u]) lsBound[u] = lsBound[v];
                continue;
            }
            if (kind === STRUCTURE) {
                if (u >= n) {
                    // entry of a summary: as late as its earliest child allows
                    if (latestStart[v] < latestStart[u]) latestStart[u] = latestStart[v];
                    if (latestFinish[v] < latestFinish[u]) latestFinish[u] = latestFinish[v];
                } else {
                    // child to its summary: a summary finishes with its last child
                    if (lfBound[v] < lfBound[u]) lfBound[u] = lfBound[v];
                }
                continue;
            }
            if (kind === 1) lfBound[u] = Math.min(lfBound[u], latestStart[v] - lag);
            else if (kind === 2) lsBound[u] = Math.min(lsBound[u], latestStart[v] - lag);
            else if (kind === 3) lfBound[u] = Math.min(lfBound[u], latestFinish[v] - lag);
            else lsBound[u] = Math.min(lsBound[u], latestFinish[v] - lag);
        }
        if (u < n && !summaries[u]) {
            const lf = Math.min(projectEndBoundary, lfBound[u], lsBound[u] + durations[u]);
            latestFinish[u] = lf;
            latestStart[u] = lf - durations[u];
            slack[u] = lf - ef[u];
        }
    }
    // the slack of a summary is the smallest slack of its tasks
    for (let i = 0; i < n; i++) if (summaries[i]) slack[i] = Infinity;
    for (let t = 0; t < tail; t++) {
        const u = order[t];
        if (u >= n || parents[u] < 0) continue;
        const p = parents[u];
        if (slack[u] < slack[p]) slack[p] = slack[u];
    }

    const progress = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        if (!summaries[i]) progress[i] = ownProgress[i];
        else if (weight[i] > 0) progress[i] = done[i] / weight[i];
        else progress[i] = milestoneCount[i] > 0 ? milestoneDone[i] / milestoneCount[i] : 0;
    }

    const cache: (GanttScheduledTask | undefined)[] = new Array(n);
    const at = (i: number): GanttScheduledTask => {
        let task = cache[i];
        if (!task) {
            const milestone = !!milestones[i];
            const duration = ef[i] - es[i];
            // a milestone left where it is keeps its own day, even when that day is not worked
            const start = milestone && es[i] === ownStart[i] ? ownDay[i] : milestone || duration <= 0 ? calendar.dayAt(es[i] - 1) : calendar.dayAt(es[i]);
            const end = milestone || duration <= 0 ? start : calendar.dayAt(ef[i] - 1);
            const summary = !!summaries[i];
            task = {
                id: tasks[i].id,
                index: i,
                start,
                end,
                duration,
                progress: progress[i],
                summary,
                milestone,
                es: es[i],
                ef: ef[i],
                slack: slack[i],
                critical: !summary && slack[i] <= 0,
                moved: !summary && es[i] > ownStart[i]
            };
            cache[i] = task;
        }
        return task;
    };

    return {
        size: n,
        cycle,
        ignoredLinks: [...ignored].filter((l) => l >= 0).map((l) => links[l].id ?? l),
        projectStart: n && Number.isFinite(projectStartBoundary) ? calendar.dayAt(projectStartBoundary) : NaN,
        projectEnd: n && Number.isFinite(projectEndBoundary) ? calendar.dayAt(projectEndBoundary - 1) : NaN,
        get: (id) => {
            const i = index.get(id);
            return i === undefined ? undefined : at(i);
        },
        at,
        indexOf: (id) => index.get(id) ?? -1,
        es,
        ef,
        slack,
        progress,
        parents,
        summaries,
        milestones
    };
}

/**
 * Finds the dependency cycle that a new dependency would close, without scheduling.
 * @returns The identifiers of the tasks of the cycle, or null when the dependency is safe.
 * @group Functions
 */
export function findGanttCycle(tasks: readonly Pick<GanttScheduleTask, 'id' | 'parent'>[], links: readonly GanttScheduleLink[]): GanttId[] | null {
    return scheduleGantt(
        tasks.map((task) => ({ id: task.id, parent: task.parent, start: 0, duration: 1 })),
        links,
        { autoSchedule: false }
    ).cycle;
}

/** Clears the parents that would make the hierarchy loop, so that it is a forest. */
function breakParentCycles(parents: Int32Array): void {
    const n = parents.length;
    const state = new Uint8Array(n); // 0: not seen, 1: on the current path, 2: done
    const path: number[] = [];
    for (let i = 0; i < n; i++) {
        if (state[i]) continue;
        let v = i;
        while (v >= 0 && state[v] === 0) {
            state[v] = 1;
            path.push(v);
            v = parents[v];
        }
        if (v >= 0 && state[v] === 1) parents[v] = -1; // v is on the current path: cut the loop above it
        for (const w of path) state[w] = 2;
        path.length = 0;
    }
}

interface Csr {
    start: Int32Array;
    edges: Int32Array;
}

function csr(nodes: number, edges: number, key: number[]): Csr {
    const start = new Int32Array(nodes + 1);
    for (let e = 0; e < edges; e++) start[key[e] + 1]++;
    for (let v = 0; v < nodes; v++) start[v + 1] += start[v];
    const fill = start.slice(0, nodes);
    const list = new Int32Array(edges);
    for (let e = 0; e < edges; e++) list[fill[key[e]]++] = e;
    return { start, edges: list };
}

/** Walks the remaining nodes back along their incoming edges until one repeats: every remaining node has a remaining predecessor. */
function findCycle(placed: Uint8Array, incoming: Csr, edgeFrom: number[], active: Uint8Array): { nodes: number[]; edges: number[] } {
    let v = placed.indexOf(0);
    const seen = new Map<number, number>();
    const path: number[] = [];
    const via: number[] = [];
    while (v >= 0 && !seen.has(v)) {
        seen.set(v, path.length);
        path.push(v);
        let next = -1;
        for (let k = incoming.start[v]; k < incoming.start[v + 1]; k++) {
            const e = incoming.edges[k];
            if (active[e] && !placed[edgeFrom[e]]) {
                next = edgeFrom[e];
                via.push(e);
                break;
            }
        }
        v = next;
    }
    if (v < 0) return { nodes: [], edges: [] };
    const first = seen.get(v)!;
    return { nodes: path.slice(first).reverse(), edges: via.slice(first) };
}

/** Identifiers of the tasks of a cycle of nodes, the entry and the finish of a summary counting once. */
function cycleIds(nodes: number[], n: number, tasks: readonly GanttScheduleTask[]): GanttId[] {
    const ids: GanttId[] = [];
    for (const node of nodes) {
        const id = tasks[node % n].id;
        if (ids[ids.length - 1] !== id) ids.push(id);
    }
    if (ids.length > 1 && ids[0] === ids[ids.length - 1]) ids.pop();
    return ids;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}
