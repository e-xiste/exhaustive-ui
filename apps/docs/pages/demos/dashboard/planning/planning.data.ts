/**
 * Mock data of the Planning screen: the deliveries, showroom appointments and team shifts around today (Tuesday,
 * December 8, 2026), and the tasks of the Winter campaign. Fixed dates only, so the server render and the browser match.
 */
import { SchedulerEvent } from '@exhaustive-ui/core/scheduler';

export type PlanKind = 'delivery' | 'showroom' | 'shift';

export const KIND_LABELS: Record<PlanKind, string> = {
    delivery: 'Delivery',
    showroom: 'Showroom appointment',
    shift: 'Team shift'
};

export const KIND_COLORS: Record<PlanKind, { color: string; textColor: string }> = {
    delivery: { color: '#3b6fd8', textColor: '#ffffff' },
    showroom: { color: '#2b2bb0', textColor: '#ffffff' },
    shift: { color: '#d3e0f8', textColor: '#1f2a5c' }
};

/** A date in December 2026 (or late November for negative days). */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

interface Seed {
    kind: PlanKind;
    title: string;
    day: number;
    from: [number, number];
    to: [number, number];
    member: string;
    note?: string;
}

const SEEDS: Seed[] = [
    // Week of December 7
    { kind: 'shift', title: 'Warehouse opening', day: 7, from: [7, 30], to: [9, 30], member: 't2' },
    { kind: 'delivery', title: 'Atelier Terre Douce: 80 Dune vases', day: 7, from: [10, 0], to: [11, 0], member: 't2', note: 'Restock of the Dune vase, check for chips on arrival.' },
    { kind: 'showroom', title: 'Sophie L.: living room project', day: 7, from: [14, 0], to: [15, 0], member: 't5' },
    { kind: 'shift', title: 'Warehouse opening', day: 8, from: [7, 30], to: [9, 30], member: 't2' },
    { kind: 'delivery', title: 'Colissimo pickup, 46 parcels', day: 8, from: [11, 0], to: [11, 30], member: 't2' },
    { kind: 'showroom', title: 'Interior designer: trade order', day: 8, from: [15, 0], to: [16, 30], member: 't1', note: 'Bring the samples of the wool rugs.' },
    { kind: 'shift', title: 'Customer care desk', day: 8, from: [13, 0], to: [17, 0], member: 't3' },
    { kind: 'delivery', title: 'Maison Laine: 12 wool rugs', day: 9, from: [9, 0], to: [10, 0], member: 't2' },
    { kind: 'showroom', title: 'Couple: bedroom lighting', day: 9, from: [11, 0], to: [12, 0], member: 't5' },
    { kind: 'shift', title: 'Photo shoot, winter lookbook', day: 9, from: [14, 0], to: [17, 30], member: 't4' },
    { kind: 'delivery', title: 'Chronopost pickup, 38 parcels', day: 10, from: [12, 0], to: [12, 30], member: 't2' },
    { kind: 'showroom', title: 'Hotel Les Tilleuls: 20 mirrors', day: 10, from: [10, 0], to: [11, 30], member: 't1' },
    { kind: 'shift', title: 'Customer care desk', day: 10, from: [14, 0], to: [18, 0], member: 't3' },
    { kind: 'delivery', title: 'Rotin Riviera: Halo pendants', day: 11, from: [9, 30], to: [10, 30], member: 't2' },
    { kind: 'showroom', title: 'Late opening, gift wrapping', day: 11, from: [17, 0], to: [20, 0], member: 't5' },
    { kind: 'shift', title: 'Showroom, Saturday', day: 12, from: [10, 0], to: [19, 0], member: 't5' },
    { kind: 'showroom', title: 'Christmas workshop: table setting', day: 12, from: [15, 0], to: [17, 0], member: 't4' },
    // Before and after, for the month view
    { kind: 'delivery', title: 'Bois Clair: armchairs', day: 2, from: [9, 0], to: [10, 0], member: 't2' },
    { kind: 'showroom', title: 'Press visit, Elle Déco', day: 3, from: [11, 0], to: [12, 0], member: 't1' },
    { kind: 'delivery', title: 'Verre Soufflé: globe lamps', day: 15, from: [9, 0], to: [10, 0], member: 't2' },
    { kind: 'showroom', title: 'Christmas workshop: wreaths', day: 19, from: [15, 0], to: [17, 0], member: 't4' },
    { kind: 'shift', title: 'Showroom, Saturday', day: 19, from: [10, 0], to: [19, 0], member: 't5' },
    { kind: 'delivery', title: 'Last carrier pickup before Christmas', day: 22, from: [16, 0], to: [17, 0], member: 't2' },
    { kind: 'shift', title: 'Inventory count', day: 29, from: [8, 0], to: [12, 0], member: 't1' }
];

export interface PlanData {
    kind: PlanKind;
    member: string;
    note?: string;
}

export const PLAN_EVENTS: SchedulerEvent[] = SEEDS.map((seed, index) => ({
    id: index + 1,
    title: seed.title,
    start: at(seed.day, ...seed.from),
    end: at(seed.day, ...seed.to),
    ...KIND_COLORS[seed.kind],
    data: { kind: seed.kind, member: seed.member, note: seed.note } satisfies PlanData
}));

export type Priority = 'High' | 'Medium' | 'Low';

export interface CampaignTask {
    id: string;
    title: string;
    assignee: string;
    priority: Priority;
    due: string;
}

export const CAMPAIGN_COLUMNS: { id: string; title: string; tasks: CampaignTask[] }[] = [
    {
        id: 'todo',
        title: 'To do',
        tasks: [
            { id: 'w9', title: 'Write the gift guide newsletter', assignee: 't4', priority: 'High', due: '2026-12-10' },
            { id: 'w10', title: 'Order kraft paper and ribbons', assignee: 't5', priority: 'Medium', due: '2026-12-11' },
            { id: 'w11', title: 'Set the free shipping banner', assignee: 't4', priority: 'Low', due: '2026-12-14' }
        ]
    },
    {
        id: 'doing',
        title: 'In progress',
        tasks: [
            { id: 'w6', title: 'Shoot the winter lookbook', assignee: 't4', priority: 'High', due: '2026-12-09' },
            { id: 'w7', title: 'Prepare 300 gift boxes', assignee: 't2', priority: 'Medium', due: '2026-12-12' },
            { id: 'w8', title: 'Answer the Black Friday reviews', assignee: 't3', priority: 'Low', due: '2026-12-07' }
        ]
    },
    {
        id: 'review',
        title: 'Review',
        tasks: [
            { id: 'w4', title: 'Showroom window, Christmas theme', assignee: 't5', priority: 'Medium', due: '2026-12-08' },
            { id: 'w5', title: 'Winter prices on 24 products', assignee: 't1', priority: 'High', due: '2026-12-09' }
        ]
    },
    {
        id: 'done',
        title: 'Done',
        tasks: [
            { id: 'w1', title: 'Pick the 12 hero products', assignee: 't1', priority: 'High', due: '2026-11-28' },
            { id: 'w2', title: 'Book the carriers for December', assignee: 't2', priority: 'Medium', due: '2026-12-01' },
            { id: 'w3', title: 'Brief the customer care team', assignee: 't3', priority: 'Low', due: '2026-12-04' }
        ]
    }
];
