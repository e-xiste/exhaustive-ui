/**
 * Mock data of the reports screen: daily figures of 2025 and 2026 until today, generated with a seeded random generator so the server
 * render and the browser show the same numbers. The report of a period is computed from them.
 */
import { Category, Channel, euro, PRODUCTS, TODAY } from '../data/dashboard-data';

function seeded(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

const rnd = seeded(2026);

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const dayCount = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86400000) + 1;

export interface ReportDay {
    date: string;
    revenue: number;
    orders: number;
    visitors: number;
    returns: number;
}

const SEASON = [0.8, 0.74, 0.84, 0.9, 0.95, 0.9, 0.84, 0.78, 1.0, 1.1, 1.55, 1.75];

/** Figures of every day from January 1, 2025 to today. */
export const DAYS: ReportDay[] = (() => {
    const days: ReportDay[] = [];
    const day = new Date(2025, 0, 1);
    while (day <= TODAY) {
        const year = day.getFullYear() === 2026 ? 1 : 0.88;
        const weekend = day.getDay() === 0 || day.getDay() === 6;
        const blackFriday = day.getMonth() === 10 && ((day.getFullYear() === 2026 && day.getDate() === 27) || (day.getFullYear() === 2025 && day.getDate() === 28));
        const revenue = Math.round(1780 * year * SEASON[day.getMonth()] * (weekend ? 1.15 : 1) * (0.85 + rnd() * 0.3) * (blackFriday ? 2.4 : 1));
        const orders = Math.round(revenue / (63 + rnd() * 9));
        const visitors = Math.round(orders / (0.021 + rnd() * 0.006));
        days.push({ date: iso(day), revenue, orders, visitors, returns: Math.round(orders * (0.028 + rnd() * 0.02)) });
        day.setDate(day.getDate() + 1);
    }
    return days;
})();

export interface Totals {
    revenue: number;
    orders: number;
    visitors: number;
    returns: number;
    days: number;
}

export function totals(from: Date, to: Date): Totals {
    const start = iso(from);
    const end = iso(to);
    const result: Totals = { revenue: 0, orders: 0, visitors: 0, returns: 0, days: 0 };
    for (const day of DAYS) {
        if (day.date >= start && day.date <= end) {
            result.revenue += day.revenue;
            result.orders += day.orders;
            result.visitors += day.visitors;
            result.returns += day.returns;
            result.days++;
        }
    }
    return result;
}

const round = (value: number, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits;

export interface MonthFigures {
    month: string;
    revenue: number;
    orders: number;
    basket: number;
    visitors: number;
    conversion: number;
    returnsRate: number;
    lastYear: number;
}

/** Figures of each month of 2026, December until today, with the revenue of the same month of 2025. */
export const MONTHLY: MonthFigures[] = MONTHS.map((_, m) => {
    const current = totals(new Date(2026, m, 1), new Date(2026, m + 1, 0));
    const previous = totals(new Date(2025, m, 1), new Date(2025, m + 1, 0));
    return {
        month: `${MONTH_NAMES[m]} 2026`,
        revenue: current.revenue,
        orders: current.orders,
        basket: round(current.revenue / Math.max(1, current.orders), 2),
        visitors: current.visitors,
        conversion: round(current.orders / Math.max(1, current.visitors), 4),
        returnsRate: round(current.returns / Math.max(1, current.orders), 4),
        lastYear: previous.revenue
    };
});

export type Comparison = 'previous' | 'lastYear' | 'none';

export const COMPARISONS: { label: string; value: Comparison }[] = [
    { label: 'Previous period', value: 'previous' },
    { label: 'Same period last year', value: 'lastYear' },
    { label: 'No comparison', value: 'none' }
];

/** Share of the revenue of each product, used for the top products. */
const PRODUCT_WEIGHT: Record<string, number> = { p2: 0.21, p1: 0.16, p4: 0.14, p8: 0.11, p6: 0.09, p5: 0.07, p3: 0.06, p11: 0.05, p10: 0.04, p9: 0.03, p12: 0.025, p7: 0.015 };

/** Monthly units of each product in 2026, for the sparklines of the top products. */
const PRODUCT_TREND: Record<string, number[]> = Object.fromEntries(PRODUCTS.map((product) => [product.id, MONTHLY.map((month) => Math.round(((month.revenue * (PRODUCT_WEIGHT[product.id] ?? 0.02)) / product.price) * (0.8 + rnd() * 0.4)))]));

const pct = (value: number, previous: number) => (previous ? round(((value - previous) / previous) * 100) : 0);

export interface ReportPeriod {
    from: Date;
    to: Date;
    comparison: Comparison;
}

/** The report of a period: the object shown on the board, in the Data tab and exported. */
export function buildReport({ from, to, comparison }: ReportPeriod) {
    const current = totals(from, to);
    const days = dayCount(from, to);
    const compareFrom = comparison === 'lastYear' ? addDays(from, -364) : addDays(from, -days);
    const compareTo = comparison === 'lastYear' ? addDays(to, -364) : addDays(from, -1);
    const previous = comparison === 'none' ? null : totals(compareFrom, compareTo);
    const basket = round(current.revenue / Math.max(1, current.orders), 2);
    const conversion = round((current.orders / Math.max(1, current.visitors)) * 100, 2);
    const returnsRate = round((current.returns / Math.max(1, current.orders)) * 100);
    // the mix moves a little with the length of the period, so a new period shows new figures
    const tilt = ((days * 7) % 5) - 2;
    const channelShares: [Channel, number][] = [
        ['Web shop', 66 + tilt],
        ['Marketplaces', 24 - tilt],
        ['Paris showroom', 10]
    ];
    const categoryShares: [Category, number][] = [
        ['Lighting', 44 + tilt],
        ['Ceramics', 27],
        ['Textiles', 17 - tilt],
        ['Furniture', 7],
        ['Mirrors', 5]
    ];
    const target = days * 3700;
    const productViews = Math.round(current.visitors * 0.58);
    const carts = Math.round(current.visitors * 0.094);
    const checkouts = Math.round(current.visitors * 0.041);
    return {
        period: { from: iso(from), to: iso(to), days },
        comparison: previous ? { mode: comparison, from: iso(compareFrom), to: iso(compareTo), revenue: previous.revenue, orders: previous.orders, basket: round(previous.revenue / Math.max(1, previous.orders), 2) } : null,
        revenue: current.revenue,
        orders: current.orders,
        basket,
        visitors: current.visitors,
        conversionRate: conversion,
        returnsRate,
        returns: current.returns,
        growth: previous ? { revenue: pct(current.revenue, previous.revenue), orders: pct(current.orders, previous.orders), basket: pct(basket, previous.revenue / Math.max(1, previous.orders)) } : null,
        goal: { target, booked: current.revenue, share: Math.round((current.revenue / target) * 100) },
        channels: channelShares.map(([channel, share]) => ({ channel, share, revenue: Math.round((current.revenue * share) / 100) })),
        categories: categoryShares.map(([category, share]) => ({ category, share, revenue: Math.round((current.revenue * share) / 100) })),
        funnel: [
            { step: 'Visitors', count: current.visitors },
            { step: 'Product views', count: productViews },
            { step: 'Added to cart', count: carts },
            { step: 'Checkout', count: checkouts },
            { step: 'Orders', count: current.orders }
        ],
        devices: [
            { device: 'Mobile', share: 58 - tilt, conversion: round(conversion * 0.78, 2) },
            { device: 'Desktop', share: 34 + tilt, conversion: round(conversion * 1.42, 2) },
            { device: 'Tablet', share: 8, conversion: round(conversion * 0.95, 2) }
        ],
        ordersByWeekday: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({ day, orders: Math.round((current.orders / 7) * [0.86, 0.82, 0.9, 0.94, 1.05, 1.27, 1.16][i]) })),
        topProducts: PRODUCTS.filter((product) => PRODUCT_WEIGHT[product.id] >= 0.06)
            .sort((a, b) => PRODUCT_WEIGHT[b.id] - PRODUCT_WEIGHT[a.id])
            .slice(0, 5)
            .map((product) => {
                const revenue = Math.round(current.revenue * PRODUCT_WEIGHT[product.id]);
                return { id: product.id, sku: product.sku, name: product.name, units: Math.round(revenue / product.price), revenue, rating: product.rating, monthlyUnits: PRODUCT_TREND[product.id] };
            })
    };
}

export type Report = ReturnType<typeof buildReport>;

const NOVEMBER = MONTHLY[10];
const OCTOBER = MONTHLY[9];
const NOVEMBER_REPORT = buildReport({ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30), comparison: 'lastYear' });

/** The monthly report sent to the team, in Markdown. */
export const NOVEMBER_MARKDOWN = `Prepared by Maud Renaud, shop manager, on December 1, 2026.

### Summary

November closed at **${euro(NOVEMBER.revenue)}**, ${pct(NOVEMBER.revenue, NOVEMBER.lastYear) >= 0 ? '+' : ''}${pct(NOVEMBER.revenue, NOVEMBER.lastYear)}% on November 2025 and ${pct(NOVEMBER.revenue, OCTOBER.revenue) >= 0 ? '+' : ''}${pct(NOVEMBER.revenue, OCTOBER.revenue)}% on October. Black Friday (November 27) was the best day of the year.

### Figures

| Figure | November | October | Change |
| --- | ---: | ---: | ---: |
| Revenue | ${euro(NOVEMBER.revenue)} | ${euro(OCTOBER.revenue)} | ${pct(NOVEMBER.revenue, OCTOBER.revenue)}% |
| Orders | ${NOVEMBER.orders.toLocaleString('en-IE')} | ${OCTOBER.orders.toLocaleString('en-IE')} | ${pct(NOVEMBER.orders, OCTOBER.orders)}% |
| Average basket | ${euro(NOVEMBER.basket, 2)} | ${euro(OCTOBER.basket, 2)} | ${pct(NOVEMBER.basket, OCTOBER.basket)}% |
| Conversion | ${round(NOVEMBER.conversion * 100, 2)}% | ${round(OCTOBER.conversion * 100, 2)}% | ${pct(NOVEMBER.conversion, OCTOBER.conversion)}% |
| Returns | ${round(NOVEMBER.returnsRate * 100)}% | ${round(OCTOBER.returnsRate * 100)}% | ${pct(NOVEMBER.returnsRate, OCTOBER.returnsRate)}% |

### By channel

${NOVEMBER_REPORT.channels.map((channel) => `- **${channel.channel}**: ${euro(channel.revenue)} (${channel.share}%)`).join('\n')}

### What worked

1. The Halo pendant lamp sold out twice on marketplaces.
2. The winter newsletter brought 1,900 visits in two days.
3. Showroom evenings on Thursdays doubled the Paris sales of those days.

### To do in December

- Reorder Dune vases before December 15.
- Publish the winter price list (see *Price changes*).
- Hire one extra packer for the two weeks before Christmas.
`;

/** Price list before and after the winter update: "SKU name price", one product per line. */
export const PRICES_BEFORE = PRODUCTS.map((product) => `${product.sku}  ${product.name}  €${product.price}`).join('\n');

const WINTER_PRICES: Record<string, number> = { p2: 205, p3: 42, p4: 549, p6: 109, p10: 85 };

export const PRICES_AFTER = [...PRODUCTS.map((product) => `${product.sku}  ${product.name}  €${WINTER_PRICES[product.id] ?? product.price}`), 'WOL-THR-GRY  Wool blanket, grey  €119'].join('\n');
