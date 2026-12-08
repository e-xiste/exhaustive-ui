/**
 * Mock data of the dashboard demo: an online shop of interior decoration. Everything is generated here with a seeded
 * random generator, so the server render and the browser show the same numbers. No backend, no network.
 */

export type OrderStatus = 'Paid' | 'Packed' | 'Shipped' | 'Delivered' | 'Pending' | 'Refunded';
export type Channel = 'Web shop' | 'Marketplaces' | 'Paris showroom';
export type Category = 'Lighting' | 'Ceramics' | 'Textiles' | 'Furniture' | 'Mirrors';

export interface Product {
    id: string;
    sku: string;
    name: string;
    category: Category;
    price: number;
    stock: number;
    threshold: number;
    supplier: string;
    rating: number;
    color: string;
    image: string;
}

export interface Customer {
    id: string;
    name: string;
    email: string;
    city: string;
    country: string;
    phone: string;
    orders: number;
    spent: number;
    since: string;
    tier: 'New' | 'Regular' | 'VIP';
    initials: string;
}

export interface OrderLine {
    productId: string;
    name: string;
    quantity: number;
    price: number;
}

export interface Order {
    id: string;
    date: string;
    customerId: string;
    customer: string;
    city: string;
    channel: Channel;
    status: OrderStatus;
    lines: OrderLine[];
    total: number;
    carrier: string;
}

export interface DailyRevenue {
    date: string;
    revenue: number;
    previous: number;
    orders: number;
}

function seeded(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

const rnd = seeded(42);
const pick = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];

export const TODAY = new Date(2026, 11, 8);

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const SUPPLIERS = ['Atelier Terre Douce', 'Lin & Co', 'Rotin Riviera', 'Maison Laine', 'Bois Clair', 'Verre Soufflé'];

export const PRODUCTS: Product[] = [
    { id: 'p1', sku: 'DUN-VAS-SND', name: 'Dune ceramic vase', category: 'Ceramics', price: 89, stock: 14, threshold: 20, supplier: 'Atelier Terre Douce', rating: 4.8, color: 'Sand', image: 'vase' },
    { id: 'p2', sku: 'HAL-PEN-RTN', name: 'Halo rattan pendant lamp', category: 'Lighting', price: 189, stock: 42, threshold: 15, supplier: 'Rotin Riviera', rating: 4.6, color: 'Natural', image: 'lamp' },
    { id: 'p3', sku: 'LIN-CUS-OAT', name: 'Linen cushion cover', category: 'Textiles', price: 39, stock: 186, threshold: 40, supplier: 'Lin & Co', rating: 4.7, color: 'Oat', image: 'cushion' },
    { id: 'p4', sku: 'WOL-RUG-160', name: 'Wool rug 160×230', category: 'Textiles', price: 529, stock: 9, threshold: 6, supplier: 'Maison Laine', rating: 4.9, color: 'Ivory', image: 'rug' },
    { id: 'p5', sku: 'ARC-MIR-OAK', name: 'Arch mirror, oak', category: 'Mirrors', price: 149, stock: 23, threshold: 10, supplier: 'Bois Clair', rating: 4.5, color: 'Oak', image: 'mirror' },
    { id: 'p6', sku: 'GLO-TBL-OPL', name: 'Globe table lamp', category: 'Lighting', price: 119, stock: 58, threshold: 15, supplier: 'Verre Soufflé', rating: 4.4, color: 'Opal', image: 'lamp' },
    { id: 'p7', sku: 'PEB-BWL-STN', name: 'Pebble stoneware bowl', category: 'Ceramics', price: 34, stock: 0, threshold: 25, supplier: 'Atelier Terre Douce', rating: 4.6, color: 'Stone', image: 'bowl' },
    { id: 'p8', sku: 'BOU-ARM-CRM', name: 'Bouclé armchair', category: 'Furniture', price: 690, stock: 6, threshold: 4, supplier: 'Bois Clair', rating: 4.8, color: 'Cream', image: 'chair' },
    { id: 'p9', sku: 'OAK-SID-TBL', name: 'Oak side table', category: 'Furniture', price: 249, stock: 17, threshold: 5, supplier: 'Bois Clair', rating: 4.3, color: 'Oak', image: 'table' },
    { id: 'p10', sku: 'LIN-THR-SGE', name: 'Waffle linen throw', category: 'Textiles', price: 79, stock: 64, threshold: 20, supplier: 'Lin & Co', rating: 4.7, color: 'Clay', image: 'throw' },
    { id: 'p11', sku: 'RND-MIR-BRS', name: 'Round mirror, brass', category: 'Mirrors', price: 179, stock: 11, threshold: 8, supplier: 'Verre Soufflé', rating: 4.6, color: 'Brass', image: 'mirror' },
    { id: 'p12', sku: 'CAN-HLD-TRV', name: 'Travertine candle holder', category: 'Ceramics', price: 45, stock: 72, threshold: 20, supplier: 'Atelier Terre Douce', rating: 4.5, color: 'Travertine', image: 'candle' }
];

const FIRST = ['Camille', 'Hugo', 'Inès', 'Léo', 'Sarah', 'Lucas', 'Chloé', 'Nathan', 'Manon', 'Jules', 'Emma', 'Louis', 'Alice', 'Gabriel', 'Léa', 'Arthur', 'Zoé', 'Raphaël', 'Lina', 'Adam'];
const LAST = ['Roux', 'Lefèvre', 'Moreau', 'Girard', 'Petit', 'Bernard', 'Dubois', 'Laurent', 'Simon', 'Michel', 'Garcia', 'Faure', 'André', 'Mercier', 'Blanc', 'Guerin', 'Boyer', 'Garnier', 'Chevalier', 'Muller'];

export const CITIES = [
    { name: 'Paris', lat: 48.8566, lng: 2.3522, weight: 9 },
    { name: 'Lyon', lat: 45.764, lng: 4.8357, weight: 5 },
    { name: 'Bordeaux', lat: 44.8378, lng: -0.5792, weight: 4 },
    { name: 'Marseille', lat: 43.2965, lng: 5.3698, weight: 4 },
    { name: 'Nantes', lat: 47.2184, lng: -1.5536, weight: 3 },
    { name: 'Lille', lat: 50.6292, lng: 3.0573, weight: 3 },
    { name: 'Toulouse', lat: 43.6047, lng: 1.4442, weight: 3 },
    { name: 'Strasbourg', lat: 48.5734, lng: 7.7521, weight: 2 },
    { name: 'Annecy', lat: 45.8992, lng: 6.1294, weight: 2 },
    { name: 'Rennes', lat: 48.1173, lng: -1.6778, weight: 2 }
];

const weightedCity = () => {
    const total = CITIES.reduce((sum, city) => sum + city.weight, 0);
    let r = rnd() * total;
    for (const city of CITIES) {
        r -= city.weight;
        if (r <= 0) return city;
    }
    return CITIES[0];
};

export const CUSTOMERS: Customer[] = Array.from({ length: 40 }, (_, i) => {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7) % LAST.length];
    const orders = 1 + Math.floor(rnd() * 14);
    const city = weightedCity();
    const since = new Date(2022 + Math.floor(rnd() * 4), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27));
    return {
        id: `c${i + 1}`,
        name: `${first} ${last}`,
        email: `${first}.${last}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@example.com',
        city: city.name,
        country: 'France',
        phone: `+33 6 ${String(10 + Math.floor(rnd() * 89))} ${String(10 + Math.floor(rnd() * 89))} ${String(10 + Math.floor(rnd() * 89))} ${String(10 + Math.floor(rnd() * 89))}`,
        orders,
        spent: Math.round(orders * (60 + rnd() * 240)),
        since: iso(since),
        tier: orders > 9 ? 'VIP' : orders > 3 ? 'Regular' : 'New',
        initials: first[0] + last[0]
    };
});

const STATUSES: OrderStatus[] = ['Paid', 'Paid', 'Packed', 'Shipped', 'Shipped', 'Delivered', 'Delivered', 'Delivered', 'Pending'];
const CHANNELS: Channel[] = ['Web shop', 'Web shop', 'Web shop', 'Marketplaces', 'Paris showroom'];
const CARRIERS = ['Colissimo', 'Chronopost', 'DHL', 'Showroom pickup'];

export const ORDERS: Order[] = Array.from({ length: 128 }, (_, i) => {
    const customer = CUSTOMERS[Math.floor(rnd() * CUSTOMERS.length)];
    const daysAgo = Math.floor(i / 4);
    const date = new Date(TODAY);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(8 + Math.floor(rnd() * 12), Math.floor(rnd() * 60));
    const lineCount = 1 + Math.floor(rnd() * 3);
    const lines: OrderLine[] = Array.from({ length: lineCount }, () => {
        const product = pick(PRODUCTS);
        return { productId: product.id, name: product.name, quantity: 1 + Math.floor(rnd() * 2), price: product.price };
    });
    const status: OrderStatus = i === 9 ? 'Refunded' : daysAgo === 0 ? pick<OrderStatus>(['Paid', 'Packed', 'Pending']) : daysAgo < 3 ? pick<OrderStatus>(['Packed', 'Shipped']) : pick(STATUSES);
    const channel = pick(CHANNELS);
    return {
        id: `MS-${10432 - i}`,
        date: date.toISOString(),
        customerId: customer.id,
        customer: customer.name,
        city: customer.city,
        channel,
        status,
        lines,
        total: Math.round(lines.reduce((sum, line) => sum + line.quantity * line.price, 0) * 100) / 100,
        carrier: channel === 'Paris showroom' ? 'Showroom pickup' : pick(CARRIERS.slice(0, 3))
    };
});

/** Revenue per day for the last 30 days, with Black Friday (Nov 27) as the peak, and the 30 days before. */
export const DAILY_REVENUE: DailyRevenue[] = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(TODAY);
    date.setDate(date.getDate() - 29 + i);
    const base = 1900 + i * 45 + rnd() * 700;
    const blackFriday = date.getMonth() === 10 && date.getDate() === 27;
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const revenue = Math.round(blackFriday ? 5960 : base * (weekend ? 1.15 : 1));
    return {
        date: iso(date),
        revenue,
        previous: Math.round((blackFriday ? 3900 : base * 0.88) - rnd() * 200),
        orders: Math.round(revenue / (blackFriday ? 42 : 64 + rnd() * 10))
    };
});

/** Number of orders for every day of 2026 until today, for the CalendarHeatmap. */
export const ORDERS_PER_DAY = (() => {
    const values: { date: string; value: number }[] = [];
    const day = new Date(2026, 0, 1);
    while (day <= TODAY) {
        const weekend = day.getDay() === 0 || day.getDay() === 6;
        const season = day.getMonth() >= 10 ? 1.8 : day.getMonth() >= 8 ? 1.2 : 1;
        values.push({ date: iso(day), value: Math.round((weekend ? 14 : 9) * season * (0.4 + rnd())) });
        day.setDate(day.getDate() + 1);
    }
    return values;
})();

/** Orders by hour of the day and day of the week, for the Heatmap. */
export const BUSY_HOURS = (() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = Array.from({ length: 14 }, (_, i) => `${8 + i}h`);
    const values = days.map((_, d) => hours.map((__, h) => Math.round((h > 3 && h < 6 ? 8 : h > 10 ? 12 : 4) * (d >= 5 ? 1.5 : 1) * (0.5 + rnd()))));
    return { days, hours, values };
})();

export const SALES_BY_CATEGORY: { category: Category; revenue: number; share: number }[] = [
    { category: 'Lighting', revenue: 39750, share: 46 },
    { category: 'Ceramics', revenue: 24195, share: 28 },
    { category: 'Textiles', revenue: 13826, share: 16 },
    { category: 'Furniture', revenue: 5184, share: 6 },
    { category: 'Mirrors', revenue: 3457, share: 4 }
];

export const SALES_BY_CHANNEL: { channel: Channel; revenue: number; share: number }[] = [
    { channel: 'Web shop', revenue: 58120, share: 67 },
    { channel: 'Marketplaces', revenue: 19870, share: 23 },
    { channel: 'Paris showroom', revenue: 8422, share: 10 }
];

export const KPIS = {
    revenue: 86412,
    previousRevenue: 76880,
    orders: 1284,
    basket: 67.3,
    growth: 12.4,
    toPrepare: 128,
    picked: 92,
    packed: 70,
    shipped: 64,
    onTime: 91,
    late: 4,
    lost: 1,
    skus: 412,
    lowStock: 3,
    outOfStock: 1,
    coverDays: 18,
    stockCoverage: 72,
    goal: 120000,
    booked: 86400,
    daysLeft: 23
};

export interface Approval {
    id: string;
    title: string;
    when: string;
    reference: string;
    body: string;
    action: string;
}

export const APPROVALS: Approval[] = [
    { id: 'a1', title: 'Reorder Dune vases', when: '12 min ago', reference: 'SKU DUN-VAS-SND', body: 'Stock lasts 6 days at the current pace. Order 80 units from Atelier Terre Douce, delivered Dec 15.', action: 'Approve order' },
    { id: 'a2', title: 'Refund a chipped mirror', when: '40 min ago', reference: 'MS-10427 · Hugo Lefèvre', body: 'Photo shows a chipped corner. Refund €149 or ship a new one from Paris.', action: 'Refund €149' },
    { id: 'a3', title: 'Raise the Halo lamp price', when: '1 h ago', reference: 'SKU HAL-PEN-RTN', body: 'Sells out on marketplaces at €189 while similar lamps sell at €215. Try €205 for two weeks.', action: 'Set €205' }
];

export interface Activity {
    title: string;
    time: string;
    kind: 'stock' | 'refund' | 'campaign' | 'order' | 'review';
}

export const ACTIVITY: Activity[] = [
    { title: 'Dune vase restock received', time: '09:12', kind: 'stock' },
    { title: 'Refund approved for MS-10418', time: '08:40', kind: 'refund' },
    { title: 'Winter campaign scheduled', time: 'Yesterday', kind: 'campaign' },
    { title: '5-star review on the Bouclé armchair', time: 'Yesterday', kind: 'review' }
];

export const TEAM = [
    { id: 't1', name: 'Maud Renaud', role: 'Shop manager', initials: 'MR' },
    { id: 't2', name: 'Yanis Haddad', role: 'Logistics', initials: 'YH' },
    { id: 't3', name: 'Clara Nguyen', role: 'Customer care', initials: 'CN' },
    { id: 't4', name: 'Théo Martin', role: 'Marketing', initials: 'TM' },
    { id: 't5', name: 'Nora Benali', role: 'Showroom', initials: 'NB' }
];

export const CURRENT_USER = TEAM[0];

export const NOTIFICATIONS = [
    { id: 'n1', title: 'Pebble bowl is out of stock', time: '10 min ago', severity: 'danger' as const },
    { id: 'n2', title: '3 suggestions wait for your approval', time: '12 min ago', severity: 'info' as const },
    { id: 'n3', title: 'Carrier strike announced in Marseille', time: '1 h ago', severity: 'warn' as const },
    { id: 'n4', title: 'New 5-star review', time: 'Yesterday', severity: 'success' as const }
];

export const euro = (value: number, digits = 0) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
