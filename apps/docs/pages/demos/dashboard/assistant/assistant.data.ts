/**
 * Answers of the offline assistant, computed from the shared mock data of the shop. No model, no network: the answer is a
 * Markdown text built here, then streamed word by word by fakeAIAssistAdapter.
 */
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { DAILY_REVENUE, euro, KPIS, ORDERS, PRODUCTS, SALES_BY_CHANNEL, TODAY } from '../data/dashboard-data';

export type Source = 'Orders' | 'Stock' | 'Revenue' | 'Customers';
export type Tone = 'Concise' | 'Friendly' | 'Detailed';
export type Intent = 'top' | 'stock' | 'late' | 'revenue' | 'help';

export interface AssistantSettings {
    tone: Tone;
    creativity: number;
    sources: Source[];
}

export const SOURCES: Source[] = ['Orders', 'Stock', 'Revenue', 'Customers'];
export const TONES: Tone[] = ['Concise', 'Friendly', 'Detailed'];

export const STARTERS: { label: string; text: string }[] = [
    { label: 'Top products this week', text: 'What are the top products this week?' },
    { label: 'Stock to reorder', text: 'Which products should I reorder?' },
    { label: 'Late orders', text: 'Which orders are late?' },
    { label: 'Revenue vs last month', text: 'How is revenue compared with last month?' }
];

export const FOLLOW_UPS: Record<Intent, string[]> = {
    top: ['Which products should I reorder?', 'How is revenue compared with last month?'],
    stock: ['What are the top products this week?', 'Which orders are late?'],
    late: ['How is revenue compared with last month?', 'Which products should I reorder?'],
    revenue: ['What are the top products this week?', 'Which orders are late?'],
    help: ['What are the top products this week?', 'Which products should I reorder?']
};

const SOURCE_OF: Record<Exclude<Intent, 'help'>, Source> = { top: 'Orders', stock: 'Stock', late: 'Orders', revenue: 'Revenue' };

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (date: string) => Math.floor((TODAY.getTime() + DAY - new Date(date).getTime()) / DAY);

export function intentOf(question: string): Intent {
    const text = question.toLowerCase();
    if (/reorder|restock|stock|run(ning)? out/.test(text)) return 'stock';
    if (/late|delay|stuck|waiting/.test(text)) return 'late';
    if (/revenue|turnover|month|sales figure|compare/.test(text)) return 'revenue';
    if (/top|best|sell|popular|product/.test(text)) return 'top';
    return 'help';
}

function topProducts() {
    const totals = new Map<string, { name: string; units: number; revenue: number }>();
    for (const order of ORDERS.filter((item) => daysAgo(item.date) < 7 && item.status !== 'Refunded')) {
        for (const line of order.lines) {
            const entry = totals.get(line.productId) ?? { name: line.name, units: 0, revenue: 0 };
            entry.units += line.quantity;
            entry.revenue += line.quantity * line.price;
            totals.set(line.productId, entry);
        }
    }
    const rows = [...totals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    return [
        `The best sellers of the last 7 days, by revenue:`,
        '',
        '| # | Product | Units | Revenue |',
        '|---|---|---:|---:|',
        ...rows.map((row, index) => `| ${index + 1} | ${row.name} | ${row.units} | ${euro(row.revenue)} |`),
        '',
        `- **${rows[0].name}** leads with ${euro(rows[0].revenue)}.`,
        `- The top 5 make ${euro(rows.reduce((sum, row) => sum + row.revenue, 0))} together.`
    ];
}

function stockToReorder() {
    const low = PRODUCTS.filter((product) => product.stock < product.threshold).sort((a, b) => a.stock - b.stock);
    return [
        `${low.length} products are under their reorder threshold:`,
        '',
        '| Product | Stock | Threshold | Supplier |',
        '|---|---:|---:|---|',
        ...low.map((product) => `| ${product.name} | ${product.stock === 0 ? '**0, out of stock**' : product.stock} | ${product.threshold} | ${product.supplier} |`),
        '',
        'What I would do:',
        '',
        ...low.map((product) => `- **${product.name}**: order ${Math.max(product.threshold * 3 - product.stock, 20)} units from ${product.supplier}.`)
    ];
}

function lateOrders() {
    const late = ORDERS.filter((order) => !['Delivered', 'Refunded'].includes(order.status) && daysAgo(order.date) > 3).sort((a, b) => a.date.localeCompare(b.date));
    const rows = late.slice(0, 6);
    return [
        `${late.length} orders are more than 3 days old and not delivered yet. The oldest:`,
        '',
        '| Order | Customer | City | Status | Days |',
        '|---|---|---|---|---:|',
        ...rows.map((order) => `| ${order.id} | ${order.customer} | ${order.city} | ${order.status} | ${daysAgo(order.date)} |`),
        '',
        `- ${late.filter((order) => order.status === 'Pending' || order.status === 'Paid').length} are still waiting to be packed: start with them.`,
        `- ${late.filter((order) => order.city === 'Marseille').length} go to Marseille, where the carrier strike slows deliveries.`
    ];
}

function revenue() {
    const week = DAILY_REVENUE.slice(-7).reduce((sum, day) => sum + day.revenue, 0);
    const previousWeek = DAILY_REVENUE.slice(-14, -7).reduce((sum, day) => sum + day.revenue, 0);
    const weekGrowth = ((week - previousWeek) / previousWeek) * 100;
    return [
        `Revenue of the last 30 days is **${euro(KPIS.revenue)}**, up **${KPIS.growth}%** on the 30 days before (${euro(KPIS.previousRevenue)}).`,
        '',
        '| Period | Revenue | Change |',
        '|---|---:|---:|',
        `| Last 30 days | ${euro(KPIS.revenue)} | +${KPIS.growth}% |`,
        `| Last 7 days | ${euro(week)} | ${weekGrowth >= 0 ? '+' : ''}${weekGrowth.toFixed(1)}% |`,
        '',
        'By channel:',
        '',
        ...SALES_BY_CHANNEL.map((channel) => `- **${channel.channel}**: ${euro(channel.revenue)} (${channel.share}%)`),
        '',
        `December target: ${euro(KPIS.booked)} booked of ${euro(KPIS.goal)}, ${KPIS.daysLeft} days left.`
    ];
}

const IDEAS: Record<Exclude<Intent, 'help'>, string> = {
    top: '**Idea:** bundle the Dune vase with the Travertine candle holder for the holidays.',
    stock: '**Idea:** ask Atelier Terre Douce for a weekly delivery until Christmas.',
    late: '**Idea:** send the Marseille customers a short apology with free gift wrapping.',
    revenue: '**Idea:** a showroom evening before Christmas could lift the Paris channel.'
};

export function answer(question: string, settings: AssistantSettings): string {
    const intent = intentOf(question);
    if (intent === 'help') {
        return ['I answer from the shop data of the last 30 days. Ask me about:', '', '- the **top products** of the week,', '- the **stock to reorder**,', '- the **late orders**,', '- the **revenue** compared with last month.'].join('\n');
    }
    const source = SOURCE_OF[intent];
    if (!settings.sources.includes(source)) {
        return `I cannot read the **${source}** data right now. Turn it on in *Data sources* in the settings and ask again.`;
    }
    const body = intent === 'top' ? topProducts() : intent === 'stock' ? stockToReorder() : intent === 'late' ? lateOrders() : revenue();
    const lines: string[] = [];
    if (settings.tone === 'Friendly') {
        lines.push('Here you go, Maud!', '');
    }
    lines.push(...body);
    if (settings.tone === 'Detailed') {
        lines.push('', `*Based on the ${source.toLowerCase()} data up to ${TODAY.toLocaleDateString('en-IE', { day: 'numeric', month: 'long' })}.*`);
    }
    if (settings.creativity >= 60) {
        lines.push('', IDEAS[intent]);
    }
    return lines.join('\n');
}

/** The offline adapter of the assistant: the same fakeAIAssistAdapter as the docs demos, answering from the shop data. */
export function assistantAdapter(settings: () => AssistantSettings) {
    return fakeAIAssistAdapter({
        latency: 450,
        chunkDelay: 18,
        respond: (request) => answer(request.text, settings())
    });
}
