/**
 * Customer messages of the inbox. Each thread is about a real order of the shared mock data, so the customer, the city and
 * the items match the Orders and Customers screens. Fixed dates, no random: the server render and the browser agree.
 */
import { CUSTOMERS, Order, ORDERS, TEAM } from '../data/dashboard-data';

export type Topic = 'Delivery' | 'Damaged item' | 'Gift wrap' | 'Showroom' | 'Address change' | 'Product question' | 'Refund';

export type ThreadChannel = 'Email' | 'Contact form' | 'Instagram';

export interface InboxMessage {
    id: string;
    from: 'customer' | 'team';
    /** Team member who wrote it, for the team messages. */
    authorId?: string;
    at: string;
    /** Markdown. */
    text: string;
}

export interface InboxNote {
    id: string;
    authorId: string;
    at: string;
    text: string;
}

export interface Thread {
    id: string;
    orderId: string;
    customerId: string;
    customer: string;
    email: string;
    city: string;
    initials: string;
    subject: string;
    topic: Topic;
    channel: ThreadChannel;
    unread: number;
    assigneeId: string;
    archived: boolean;
    messages: InboxMessage[];
    notes: InboxNote[];
}

export const TOPIC_SEVERITY: Record<Topic, 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'> = {
    Delivery: 'info',
    'Damaged item': 'warn',
    'Gift wrap': 'secondary',
    Showroom: 'secondary',
    'Address change': 'info',
    'Product question': 'secondary',
    Refund: 'danger'
};

export const orderOf = (id: string): Order => ORDERS.find((order) => order.id === id) ?? ORDERS[0];

export const teamMember = (id: string | undefined) => TEAM.find((member) => member.id === id) ?? TEAM[0];

interface ThreadSeed {
    id: string;
    orderId: string;
    subject: string;
    topic: Topic;
    channel: ThreadChannel;
    unread: number;
    assigneeId: string;
    messages: Omit<InboxMessage, 'id'>[];
    notes?: Omit<InboxNote, 'id'>[];
}

const SEEDS: ThreadSeed[] = [
    {
        id: 'th1',
        orderId: 'MS-10426',
        subject: 'Will the armchairs arrive before Friday?',
        topic: 'Delivery',
        channel: 'Email',
        unread: 2,
        assigneeId: 't2',
        messages: [
            {
                from: 'customer',
                at: '2026-12-07T18:20:00',
                text: 'Hello, I ordered two Bouclé armchairs last week. The tracking page says *in transit* since Saturday. Will they arrive before Friday? We have guests for the weekend.'
            },
            { from: 'customer', at: '2026-12-08T08:05:00', text: 'Also, could the driver call me 30 minutes before? I work from home, but in the garden studio.' }
        ],
        notes: [{ authorId: 't2', at: '2026-12-08T08:30:00', text: 'DHL confirms delivery Thursday between 9:00 and 13:00.' }]
    },
    {
        id: 'th2',
        orderId: 'MS-10420',
        subject: 'Scratch on one of the oak side tables',
        topic: 'Damaged item',
        channel: 'Email',
        unread: 1,
        assigneeId: 't3',
        messages: [
            {
                from: 'customer',
                at: '2026-12-06T10:12:00',
                text: 'Hi, the oak side tables arrived yesterday. One has a deep scratch on the top, about 8 cm. The box was dented on that corner, I kept it.'
            },
            {
                from: 'team',
                authorId: 't3',
                at: '2026-12-06T11:30:00',
                text: 'Hello Louis, I am sorry about this, and thank you for the details.\n\nWe can:\n\n- **send a new table** this week and pick up the damaged one, or\n- **refund €249** and you keep it.\n\nWhich do you prefer?'
            },
            { from: 'customer', at: '2026-12-08T09:20:00', text: 'A new one please. Can the driver pick up the damaged one at the same time? I am home after 5 pm.' }
        ],
        notes: [{ authorId: 't3', at: '2026-12-06T11:35:00', text: 'Bois Clair agrees to take the damaged table back for a credit note.' }]
    },
    {
        id: 'th3',
        orderId: 'MS-10431',
        subject: 'Gift wrapping for two vases',
        topic: 'Gift wrap',
        channel: 'Contact form',
        unread: 1,
        assigneeId: 't3',
        messages: [
            {
                from: 'customer',
                at: '2026-12-08T09:31:00',
                text: 'Hello! The two Dune vases are a gift for my sister. Could you wrap them separately and add a card: *Joyeux Noël Margaux, with love, Léa*? Happy to pay for it.'
            }
        ]
    },
    {
        id: 'th4',
        orderId: 'MS-10429',
        subject: 'Seeing the Bouclé armchair at the showroom',
        topic: 'Showroom',
        channel: 'Instagram',
        unread: 0,
        assigneeId: 't5',
        messages: [
            { from: 'customer', at: '2026-12-07T19:02:00', text: 'Hi, I will pick up my order at the showroom. Could I also see the cream Bouclé armchair before buying one? Is Saturday morning ok?' },
            {
                from: 'team',
                authorId: 't5',
                at: '2026-12-08T08:45:00',
                text: 'Hi Arthur, of course. The showroom opens **Saturday at 10:00**, 12 rue de Charonne. I will keep the armchair by the window for you, and your order will be ready at the counter.'
            },
            { from: 'customer', at: '2026-12-08T08:52:00', text: 'Perfect, see you Saturday 👍' }
        ]
    },
    {
        id: 'th5',
        orderId: 'MS-10422',
        subject: 'New delivery address for the rugs',
        topic: 'Address change',
        channel: 'Email',
        unread: 1,
        assigneeId: 't2',
        messages: [
            {
                from: 'customer',
                at: '2026-12-08T07:48:00',
                text: 'Good morning, I moved last week and forgot to update my address. Please deliver the rugs to:\n\nLucas Guerin\n14 rue Sainte-Catherine, 3rd floor\n69001 Lyon\n+33 6 41 22 87 15\n\nThe parcel is not shipped yet, I hope it is not too late.'
            }
        ]
    },
    {
        id: 'th6',
        orderId: 'MS-10425',
        subject: 'Parcel late in Marseille',
        topic: 'Delivery',
        channel: 'Email',
        unread: 1,
        assigneeId: 't2',
        messages: [{ from: 'customer', at: '2026-12-08T10:02:00', text: 'My parcel should have arrived yesterday. Chronopost says *delayed* and nothing more. Is it lost?' }]
    },
    {
        id: 'th7',
        orderId: 'MS-10410',
        subject: 'Hanging the brass mirror',
        topic: 'Product question',
        channel: 'Contact form',
        unread: 0,
        assigneeId: 't3',
        messages: [
            { from: 'customer', at: '2026-12-07T15:10:00', text: 'Is the round brass mirror heavy? I would like to hang it on a plasterboard wall.' },
            {
                from: 'team',
                authorId: 't3',
                at: '2026-12-07T16:02:00',
                text: 'Hello Zoé, it weighs **4.2 kg** for a diameter of 60 cm. On plasterboard, use two hollow-wall anchors rated 10 kg or more; the brass hook comes with the mirror.'
            }
        ]
    },
    {
        id: 'th8',
        orderId: 'MS-10423',
        subject: 'Broken mirror, refund',
        topic: 'Refund',
        channel: 'Email',
        unread: 0,
        assigneeId: 't3',
        messages: [
            { from: 'customer', at: '2026-12-06T09:30:00', text: 'The brass mirror arrived broken, the glass is in pieces. I would rather get a refund.' },
            { from: 'team', authorId: 't3', at: '2026-12-06T10:05:00', text: 'Hello Manon, I am so sorry. I refunded **€179** to your card today, it shows in 3 to 5 days. No need to send anything back.' },
            { from: 'customer', at: '2026-12-06T10:40:00', text: 'Thank you for the quick answer!' }
        ]
    }
];

export const THREADS: Thread[] = SEEDS.map((seed) => {
    const order = orderOf(seed.orderId);
    const customer = CUSTOMERS.find((item) => item.id === order.customerId) ?? CUSTOMERS[0];
    return {
        id: seed.id,
        orderId: order.id,
        customerId: customer.id,
        customer: order.customer,
        email: customer.email,
        city: order.city,
        initials: customer.initials,
        subject: seed.subject,
        topic: seed.topic,
        channel: seed.channel,
        unread: seed.unread,
        assigneeId: seed.assigneeId,
        archived: false,
        messages: seed.messages.map((message, index) => ({ ...message, id: `${seed.id}-m${index + 1}` })),
        notes: (seed.notes ?? []).map((note, index) => ({ ...note, id: `${seed.id}-n${index + 1}` }))
    };
});

export interface QuickReply {
    id: string;
    label: string;
    /** HTML of the reply, {name} is the first name of the customer. */
    html: string;
}

export const QUICK_REPLIES: QuickReply[] = [
    {
        id: 'delivery',
        label: 'Delivery times',
        html: '<p>Hello {name},</p><p>Your parcel is on its way. Deliveries take 2 to 3 working days in mainland France, and the carrier sends you a tracking link by text message the day before.</p><p>Maud</p>'
    },
    {
        id: 'delay',
        label: 'Carrier delay',
        html: '<p>Hello {name},</p><p>Your parcel is not lost: a carrier strike slows down deliveries in Marseille this week. We follow it every day and will write to you as soon as it moves.</p><p>Maud</p>'
    },
    {
        id: 'giftwrap',
        label: 'Gift wrapping',
        html: '<p>Hello {name},</p><p>With pleasure! We wrap each item in recycled paper with a linen ribbon, and add a handwritten card. It is free for the holidays.</p><p>Maud</p>'
    },
    {
        id: 'showroom',
        label: 'Showroom hours',
        html: '<p>Hello {name},</p><p>The Paris showroom, 12 rue de Charonne, is open Tuesday to Saturday from 10:00 to 19:00. Tell us what you want to see and we will keep it aside for you.</p><p>Maud</p>'
    },
    {
        id: 'damaged',
        label: 'Damaged item',
        html: '<p>Hello {name},</p><p>I am sorry the item arrived damaged. We send a new one today, and the driver picks up the damaged one at the same time. You have nothing to pack or pay.</p><p>Maud</p>'
    }
];

/** The quick reply that fits each topic best, used by the main button of the SplitButton. */
export const TOPIC_REPLY: Record<Topic, string> = {
    Delivery: 'delivery',
    'Damaged item': 'damaged',
    'Gift wrap': 'giftwrap',
    Showroom: 'showroom',
    'Address change': 'delivery',
    'Product question': 'showroom',
    Refund: 'damaged'
};
