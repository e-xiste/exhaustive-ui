import { PRODUCTS, SUPPLIERS } from '../data/dashboard-data';

/** Extra mock data of the suppliers screen. Deterministic, no Math.random. */

export type PurchaseStatus = 'Draft' | 'Sent' | 'Confirmed' | 'In transit' | 'Received' | 'Late';

export const PURCHASE_SEVERITY: Record<PurchaseStatus, 'secondary' | 'info' | 'contrast' | 'success' | 'warn'> = {
    Draft: 'secondary',
    Sent: 'info',
    Confirmed: 'info',
    'In transit': 'contrast',
    Received: 'success',
    Late: 'warn'
};

export const OPEN_STATUSES: PurchaseStatus[] = ['Sent', 'Confirmed', 'In transit', 'Late'];

export interface PurchaseLine {
    productId: string;
    name: string;
    quantity: number;
    cost: number;
}

export interface PurchaseOrder {
    id: string;
    date: string;
    expected: string;
    status: PurchaseStatus;
    lines: PurchaseLine[];
    total: number;
}

export interface Supplier {
    id: string;
    name: string;
    initials: string;
    city: string;
    speciality: string;
    contact: string;
    phone: string;
    email: string;
    siret: string;
    quality: number;
    leadTime: number;
    onTime: number;
    spend: number;
    terms: { payment: string; minimum: number; shipping: string; returns: string };
    orders: PurchaseOrder[];
}

const INFO: Omit<Supplier, 'id' | 'name' | 'initials' | 'orders' | 'spend'>[] = [
    {
        city: 'Vallauris',
        speciality: 'Handmade ceramics',
        contact: 'Élise Fabre',
        phone: '+33493641287',
        email: 'elise@terredouce.example',
        siret: '81234567800021',
        quality: 5,
        leadTime: 12,
        onTime: 84,
        terms: { payment: '30 days end of month', minimum: 600, shipping: 'Free from €1,500', returns: 'Breakage refunded on photo' }
    },
    {
        city: 'Roubaix',
        speciality: 'Linen textiles',
        contact: 'Marc Delattre',
        phone: '+33320457810',
        email: 'marc@linco.example',
        siret: '79845612300018',
        quality: 4,
        leadTime: 7,
        onTime: 96,
        terms: { payment: '45 days', minimum: 400, shipping: 'Free from €800', returns: '30 days, unopened' }
    },
    {
        city: 'Nice',
        speciality: 'Rattan lighting',
        contact: 'Sofia Bellini',
        phone: '+33493887402',
        email: 'sofia@rotinriviera.example',
        siret: '88412365900034',
        quality: 4,
        leadTime: 18,
        onTime: 78,
        terms: { payment: '50% upfront, 50% on delivery', minimum: 1000, shipping: '€90 per pallet', returns: 'Defects only' }
    },
    {
        city: 'Mazamet',
        speciality: 'Wool rugs',
        contact: 'Paul Cabrol',
        phone: '+33563610955',
        email: 'paul@maisonlaine.example',
        siret: '52398741600027',
        quality: 5,
        leadTime: 21,
        onTime: 91,
        terms: { payment: '30 days', minimum: 1500, shipping: 'Free', returns: '14 days' }
    },
    {
        city: 'Nantes',
        speciality: 'Oak furniture and frames',
        contact: 'Julie Le Goff',
        phone: '+33240738216',
        email: 'julie@boisclair.example',
        siret: '75214896300045',
        quality: 4,
        leadTime: 15,
        onTime: 88,
        terms: { payment: '30 days end of month', minimum: 800, shipping: '€140 per delivery', returns: 'Defects only' }
    },
    {
        city: 'Biot',
        speciality: 'Blown glass',
        contact: 'Nicolas Arnaud',
        phone: '+33493650033',
        email: 'nicolas@verresouffle.example',
        siret: '43987125600012',
        quality: 3,
        leadTime: 10,
        onTime: 93,
        terms: { payment: '30 days', minimum: 500, shipping: 'Free from €1,000', returns: 'Breakage refunded on photo' }
    }
];

const STATUS_PLAN: PurchaseStatus[][] = [
    ['Confirmed', 'Late', 'Received', 'Received'],
    ['In transit', 'Received', 'Received', 'Received'],
    ['Sent', 'Late', 'Received', 'Received'],
    ['Confirmed', 'Received', 'Received'],
    ['In transit', 'Confirmed', 'Received', 'Received'],
    ['Received', 'Received', 'Received']
];

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const SUPPLIER_LIST: Supplier[] = SUPPLIERS.map((name, s) => {
    const info = INFO[s];
    const products = PRODUCTS.filter((product) => product.supplier === name);
    const orders: PurchaseOrder[] = STATUS_PLAN[s].map((status, o) => {
        const date = new Date(2026, 11, 8 - (o * 19 + s * 3 + 2));
        const expected = new Date(date);
        expected.setDate(expected.getDate() + info.leadTime + 1);
        if (status === 'Late') expected.setTime(Math.min(expected.getTime(), new Date(2026, 11, 8 - s - 1).getTime()));
        const lines = products.slice(0, 1 + ((o + s) % Math.max(1, products.length))).map((product, l) => ({
            productId: product.id,
            name: product.name,
            quantity: 10 + ((s * 7 + o * 3 + l * 2) % 5) * 10,
            cost: Math.round(product.price * 0.42)
        }));
        return {
            id: `PO-${2400 - s * 10 - o}`,
            date: iso(date),
            expected: iso(expected),
            status,
            lines,
            total: lines.reduce((sum, line) => sum + line.quantity * line.cost, 0)
        };
    });
    return {
        id: `s${s + 1}`,
        name,
        initials: name
            .replaceAll('&', '')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join(''),
        ...info,
        orders,
        spend: [18400, 12650, 21900, 15200, 24300, 9800][s]
    };
});

export const NODE_SUPPLY_CHAIN = {
    warehouse: { name: 'Saint-Ouen warehouse', detail: '1,200 m² · 3 people' },
    showroom: { name: 'Paris showroom', detail: 'Le Marais · pickup point' },
    carriers: ['Colissimo', 'Chronopost', 'DHL']
};
