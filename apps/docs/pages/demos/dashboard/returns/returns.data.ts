import { CUSTOMERS, ORDERS } from '../data/dashboard-data';

export type ReturnState = 'Requested' | 'Received' | 'Refunded' | 'Refused';
export type ReturnReason = 'Damaged in transit' | 'Not as pictured' | 'Changed my mind' | 'Wrong item sent';

export interface ReturnPhoto {
    src: string;
    alt: string;
}

export interface ReturnRequest {
    id: string;
    orderId: string;
    customerId: string;
    customer: string;
    initials: string;
    productId: string;
    product: string;
    reason: ReturnReason;
    comment: string;
    requested: string;
    refund: number;
    state: ReturnState;
    experience: number;
    photos: ReturnPhoto[];
}

type Shape = 'mirror' | 'vase' | 'lamp' | 'bowl' | 'chair';

/** Outline of the product on the photo placeholder, drawn in a 120×90 box. */
const SHAPES: Record<Shape, string> = {
    mirror: '<path d="M40 82V34a20 20 0 0 1 40 0v48z" fill="#e9eef7" stroke="#a88a5c" stroke-width="4"/>',
    vase: '<path d="M50 14h20v8c10 8 14 18 14 30 0 16-10 30-24 30S36 68 36 52c0-12 4-22 14-30z" fill="#d9c7a6" stroke="#a88a5c" stroke-width="2"/>',
    lamp: '<path d="M38 40c0-14 10-24 22-24s22 10 22 24z" fill="#d8b98a" stroke="#9c7a48" stroke-width="2"/><path d="M60 40v34M46 78h28" stroke="#6b5a44" stroke-width="3"/>',
    bowl: '<path d="M28 44h64c0 18-14 30-32 30S28 62 28 44z" fill="#b9b2a6" stroke="#857d70" stroke-width="2"/>',
    chair: '<rect x="32" y="22" width="56" height="36" rx="14" fill="#efe8dc" stroke="#b5a68e" stroke-width="2"/><rect x="28" y="48" width="64" height="18" rx="8" fill="#f4eee4" stroke="#b5a68e" stroke-width="2"/><path d="M36 66v14M84 66v14" stroke="#8b7356" stroke-width="3"/>'
};

/** Damage drawn on top of the product: a crack, a chip or a stain. */
const DAMAGE = {
    crack: '<path d="M54 26l6 10-5 8 7 9-4 10" fill="none" stroke="#c43a3a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
    chip: '<path d="M70 30l8 3-3 8z" fill="#fff" stroke="#c43a3a" stroke-width="2"/><circle cx="74" cy="35" r="11" fill="none" stroke="#c43a3a" stroke-width="2" stroke-dasharray="3 3"/>',
    stain: '<ellipse cx="66" cy="54" rx="10" ry="6" fill="#8a6a3a" opacity=".55"/><circle cx="66" cy="54" r="14" fill="none" stroke="#c43a3a" stroke-width="2" stroke-dasharray="3 3"/>',
    none: ''
};

/** A small inline SVG photo placeholder: no file, no network. */
function photo(shape: Shape, damage: keyof typeof DAMAGE, background: string, zoom = false) {
    const transform = zoom ? ' transform="translate(-60 -30) scale(2)"' : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="${background}"/><rect y="74" width="120" height="16" fill="#000" opacity=".06"/><g${transform}>${SHAPES[shape]}${DAMAGE[damage]}</g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type ReturnSeed = Omit<ReturnRequest, 'orderId' | 'customerId' | 'customer' | 'initials'>;

const SEEDS: ReturnSeed[] = [
    {
        id: 'R-2041',
        productId: 'p5',
        product: 'Arch mirror, oak',
        reason: 'Damaged in transit',
        comment: 'The bottom corner of the frame arrived chipped, the box was crushed on that side.',
        requested: '2026-12-07',
        refund: 149,
        state: 'Requested',
        experience: 4,
        photos: [
            { src: photo('mirror', 'chip', '#f3efe8'), alt: 'Arch mirror with a chipped corner' },
            { src: photo('mirror', 'chip', '#ece6dc', true), alt: 'Close-up of the chipped corner of the mirror frame' }
        ]
    },
    {
        id: 'R-2040',
        productId: 'p1',
        product: 'Dune ceramic vase',
        reason: 'Damaged in transit',
        comment: 'A crack runs down the neck of the vase. Water leaks from it.',
        requested: '2026-12-06',
        refund: 89,
        state: 'Received',
        experience: 3,
        photos: [
            { src: photo('vase', 'crack', '#efe9e1'), alt: 'Dune vase with a crack down the neck' },
            { src: photo('vase', 'crack', '#e8e1d6', true), alt: 'Close-up of the crack on the vase' }
        ]
    },
    {
        id: 'R-2039',
        productId: 'p8',
        product: 'Bouclé armchair',
        reason: 'Not as pictured',
        comment: 'The fabric is more grey than cream, and there is a mark on the seat.',
        requested: '2026-12-05',
        refund: 690,
        state: 'Requested',
        experience: 2,
        photos: [
            { src: photo('chair', 'stain', '#eef0f3'), alt: 'Bouclé armchair with a mark on the seat' },
            { src: photo('chair', 'none', '#e7eaef'), alt: 'Bouclé armchair, full view' }
        ]
    },
    {
        id: 'R-2038',
        productId: 'p6',
        product: 'Globe table lamp',
        reason: 'Wrong item sent',
        comment: 'I ordered the opal globe and received the smoked one.',
        requested: '2026-12-03',
        refund: 119,
        state: 'Received',
        experience: 4,
        photos: [{ src: photo('lamp', 'none', '#f1ede6'), alt: 'Smoked globe lamp received instead of the opal one' }]
    },
    {
        id: 'R-2037',
        productId: 'p7',
        product: 'Pebble stoneware bowl',
        reason: 'Changed my mind',
        comment: 'Smaller than I expected, I would rather have the large one when it is back.',
        requested: '2026-12-02',
        refund: 34,
        state: 'Requested',
        experience: 5,
        photos: [{ src: photo('bowl', 'none', '#eeebe6'), alt: 'Pebble bowl, unused, in its box' }]
    }
];

/** Links each return to a real delivered order of the shared data that contains the returned product. */
const used = new Set<string>();
export const RETURNS: ReturnRequest[] = SEEDS.map((seed) => {
    const order = ORDERS.find((entry) => !used.has(entry.id) && entry.status === 'Delivered' && entry.date.slice(0, 10) < seed.requested && entry.lines.some((line) => line.productId === seed.productId)) ?? ORDERS[20];
    used.add(order.id);
    const customer = CUSTOMERS.find((entry) => entry.id === order.customerId);
    return { ...seed, orderId: order.id, customerId: order.customerId, customer: order.customer, initials: customer?.initials ?? order.customer.slice(0, 2) };
});

/** Why customers returned items over the last 90 days, in percent. */
export const RETURN_REASONS: { label: ReturnReason | 'Other'; value: number }[] = [
    { label: 'Damaged in transit', value: 41 },
    { label: 'Not as pictured', value: 24 },
    { label: 'Changed my mind', value: 21 },
    { label: 'Wrong item sent', value: 9 },
    { label: 'Other', value: 5 }
];

export const RETURN_STATS = {
    rate: 3.8,
    previousRate: 4.4,
    target: 5,
    returns90: 49,
    refunded90: 6120,
    averageDays: 4.2
};
