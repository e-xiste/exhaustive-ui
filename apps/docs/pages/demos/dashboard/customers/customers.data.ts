/**
 * Extra mock data of the Customers screen: notes, interests, reviews and activity of each shared customer. Generated with a
 * seeded generator, so the server render and the browser show the same profile.
 */
import { CUSTOMERS, Customer, ORDERS, PRODUCTS, TEAM } from '../data/dashboard-data';

function seeded(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

const rnd = seeded(7);
const pick = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];

export interface CustomerNote {
    author: string;
    date: string;
    text: string;
}

export interface CustomerReview {
    product: string;
    rating: number;
    date: string;
    text: string;
}

export interface CustomerEvent {
    title: string;
    date: string;
    kind: 'order' | 'review' | 'contact' | 'account';
}

export interface CustomerProfile {
    pinned: string;
    notes: CustomerNote[];
    interests: string[];
    reviews: CustomerReview[];
    activity: CustomerEvent[];
}

const INTERESTS = ['Ceramics', 'Lighting', 'Wool rugs', 'Linen', 'Oak furniture', 'Mirrors', 'Japandi', 'Earth tones', 'Rattan', 'Candles', 'Small spaces', 'Showroom events'];

const PINNED = [
    'Prefers delivery after 6 pm. Leave parcels with the concierge.',
    'Furnishing a new flat. Send the new arrivals in ceramics first.',
    'Asked to be told when the Bouclé armchair comes back in cream.',
    'Gift buyer: always add a handwritten card and no price on the slip.',
    'Interior designer. Buys for clients, ask about the trade discount.',
    'Sensitive to delays. Call before any change of delivery date.'
];

const NOTES = [
    'Called about the colour of the Wool rug. Sent two photos in daylight, she kept the ivory.',
    'Came to the showroom with a friend, spent an hour on the lighting wall. Wants the Halo pendant in a bigger size.',
    'Parcel arrived with a dented box, nothing broken. Offered a 10% code for the next order, accepted.',
    'Asked whether the Dune vase is watertight. Yes, glazed inside. Sent the care guide.',
    'Wants to be on the list for the spring ceramics drop. Added to the early access segment.',
    'Paid by bank transfer for a large order. Check the payment before packing next time.',
    'Very happy with the oak mirror, sent a photo of it in her hallway. Ask if we can use it on Instagram.',
    'Returned a cushion cover, the oat was too light for the sofa. Exchanged for clay.'
];

const REVIEWS = [
    'Even nicer than on the photos. Solid, well packed, arrived in two days.',
    'Beautiful piece, the colour is a little warmer than expected but I love it.',
    'Good quality, the delivery took longer than announced.',
    'Third order, always perfect. The handwritten card is a lovely touch.',
    'Nice but smaller than I thought. Check the dimensions before buying.',
    'Exactly what my living room needed. Friends ask where it comes from.'
];

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const daysBefore = (days: number) => {
    const date = new Date(2026, 11, 8);
    date.setDate(date.getDate() - days);
    return iso(date);
};

export const PROFILES: Record<string, CustomerProfile> = Object.fromEntries(
    CUSTOMERS.map((customer, index) => {
        const orders = ORDERS.filter((order) => order.customerId === customer.id);
        const interests = Array.from(new Set(Array.from({ length: 3 + Math.floor(rnd() * 3) }, () => pick(INTERESTS))));
        const noteCount = 2 + Math.floor(rnd() * 4);
        const notes: CustomerNote[] = Array.from({ length: noteCount }, (_, i) => ({
            author: pick(TEAM.slice(0, 3)).name,
            date: daysBefore(4 + i * 17 + Math.floor(rnd() * 10)),
            text: NOTES[(index + i * 3) % NOTES.length]
        }));
        const reviewCount = customer.tier === 'New' ? Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 3);
        const reviews: CustomerReview[] = Array.from({ length: reviewCount }, (_, i) => {
            const rating = 3 + Math.floor(rnd() * 3);
            return { product: pick(PRODUCTS).name, rating, date: daysBefore(9 + i * 23), text: REVIEWS[(index + i) % REVIEWS.length] };
        });
        const activity: CustomerEvent[] = [
            ...orders.slice(0, 3).map((order) => ({ title: `Ordered ${order.id}, ${order.lines[0].name}${order.lines.length > 1 ? ' and more' : ''}`, date: order.date.slice(0, 10), kind: 'order' as const })),
            ...reviews.slice(0, 1).map((review) => ({ title: `Left ${review.rating} stars on the ${review.product}`, date: review.date, kind: 'review' as const })),
            { title: notes[0].text.split('.')[0], date: notes[0].date, kind: 'contact' as const },
            { title: 'Created an account', date: customer.since, kind: 'account' as const }
        ].sort((a, b) => b.date.localeCompare(a.date));
        return [customer.id, { pinned: PINNED[index % PINNED.length], notes, interests, reviews, activity }];
    })
);

/** New customers per month over the last 12 months, January to December 2026. */
export const NEW_PER_MONTH = [6, 5, 7, 6, 8, 7, 5, 6, 9, 11, 14, 9];

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const CUSTOMER_LIST: (Customer & { lastOrder: string | null })[] = CUSTOMERS.map((customer) => {
    const last = ORDERS.find((order) => order.customerId === customer.id);
    return { ...customer, lastOrder: last ? last.date.slice(0, 10) : null };
});
