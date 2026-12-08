import { Channel, Order, OrderStatus, TODAY } from '../data/dashboard-data';

export const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Paid', 'Packed', 'Shipped', 'Delivered', 'Refunded'];
export const ORDER_CHANNELS: Channel[] = ['Web shop', 'Marketplaces', 'Paris showroom'];

/** The steps an order goes through, in order. */
export const ORDER_FLOW = ['Paid', 'Packed', 'Shipped', 'Delivered'] as const;

const DAY = 24 * 60 * 60 * 1000;

/** Days between the order and today (the demo is frozen on Dec 8, 2026). */
export function ageInDays(order: Order) {
    const date = new Date(order.date);
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    return Math.round((TODAY.getTime() - start) / DAY);
}

/** Paid or packed more than two days ago and still not handed to the carrier. */
export function isLate(order: Order) {
    return (order.status === 'Paid' || order.status === 'Packed') && ageInDays(order) > 2;
}

/**
 * The shared mock data draws the status of older orders at random, so some orders of last month are still "Paid".
 * In the order list, anything paid or packed more than a week ago has long been delivered.
 */
export function settle(order: Order): Order {
    return (order.status === 'Paid' || order.status === 'Packed') && ageInDays(order) > 6 ? { ...order, status: 'Delivered' } : order;
}

export function trackingNumber(order: Order) {
    const digits = order.id.replace(/\D/g, '');
    switch (order.carrier) {
        case 'Colissimo':
            return `6A${digits}${digits.slice(1)}FR`;
        case 'Chronopost':
            return `XY${digits}0${digits.slice(2)}FR`;
        case 'DHL':
            return `JD01460${digits}${digits.slice(3)}`;
        default:
            return null;
    }
}

export interface OrderStep {
    label: string;
    time: Date | null;
    done: boolean;
    refund?: boolean;
}

/** Progress of an order: paid, packed, shipped, delivered, with the time of each step reached. */
export function orderSteps(order: Order): OrderStep[] {
    const reached: Record<OrderStatus, number> = { Pending: -1, Paid: 0, Packed: 1, Shipped: 2, Delivered: 3, Refunded: 0 };
    const offsets = [0, 5, 26, 74];
    const start = new Date(order.date).getTime();
    const steps: OrderStep[] = ORDER_FLOW.map((label, i) => {
        const done = i <= reached[order.status];
        return { label, done, time: done ? new Date(start + offsets[i] * 60 * 60 * 1000) : null };
    });
    if (order.status === 'Refunded') {
        return [steps[0], { label: 'Refunded', done: true, refund: true, time: null }];
    }
    return steps;
}
