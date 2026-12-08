import type { FormSchema } from '@exhaustive-ui/core/formrenderer';
import { TEAM } from '../data/dashboard-data';

export const SHOP_NAME = 'Maison Sable';

export const ROLES = ['Owner', 'Manager', 'Logistics', 'Customer care', 'Marketing', 'Showroom', 'Read only'];

export interface TeamMember {
    id: string;
    name: string;
    initials: string;
    email: string;
    role: string;
    lastSeen: string;
    pending?: boolean;
}

const LAST_SEEN = ['Online now', '12 min ago', '1 h ago', 'Yesterday', '3 days ago'];
const ROLE_OF: Record<string, string> = { 'Shop manager': 'Owner', Logistics: 'Logistics', 'Customer care': 'Customer care', Marketing: 'Marketing', Showroom: 'Showroom' };

export const TEAM_MEMBERS: TeamMember[] = TEAM.map((member, index) => ({
    id: member.id,
    name: member.name,
    initials: member.initials,
    email: `${member.name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}@maisonsable.fr`,
    role: ROLE_OF[member.role] ?? 'Read only',
    lastSeen: LAST_SEEN[index % LAST_SEEN.length]
}));

export const SHOP_SCHEMA: FormSchema = {
    version: 1,
    columns: 2,
    fields: [
        { key: 'shopName', type: 'text', label: 'Shop name', required: true, maxLength: 40, hint: 'Shown on the web shop and on invoices.' },
        { key: 'legalName', type: 'text', label: 'Legal name', required: true, maxLength: 80 },
        {
            key: 'vat',
            type: 'vat',
            label: 'VAT number',
            required: true,
            pattern: '^FR\\d{2} \\d{3} \\d{3} \\d{3}$',
            hint: 'French format: FR followed by 11 digits.',
            messages: { pattern: 'Enter the 11 digits of the VAT number.', required: 'The VAT number is printed on every invoice.' }
        },
        { key: 'phone', type: 'phone', label: 'Phone', required: true, props: { defaultCountry: 'FR' }, hint: 'Customers see it on the contact page.' },
        { key: 'street', type: 'text', label: 'Street address', required: true, colSpan: 2 },
        { key: 'postcode', type: 'text', label: 'Postcode', required: true, pattern: '^\\d{5}$', messages: { pattern: 'A French postcode has 5 digits.' } },
        { key: 'city', type: 'text', label: 'City', required: true },
        { key: 'currency', type: 'select', label: 'Currency', required: true, options: ['EUR - Euro', 'GBP - Pound sterling', 'CHF - Swiss franc', 'USD - US dollar'] },
        { key: 'email', type: 'email', label: 'Contact email', required: true },
        { key: 'opens', type: 'time', label: 'Showroom opens at', required: true },
        { key: 'closes', type: 'time', label: 'Showroom closes at', required: true }
    ],
    submitLabel: 'Save the shop profile'
};

const at = (hours: number, minutes = 0) => new Date(2026, 11, 8, hours, minutes);

export const SHOP_VALUE = {
    shopName: SHOP_NAME,
    legalName: 'Maison Sable SAS',
    vat: 'FR32 853 412 907',
    phone: '+33142718530',
    street: '48 rue de Charonne',
    postcode: '75011',
    city: 'Paris',
    currency: 'EUR - Euro',
    email: 'hello@maisonsable.fr',
    opens: at(10),
    closes: at(19, 30)
};

export interface NotificationSetting {
    id: string;
    label: string;
    hint: string;
    enabled: boolean;
    email: boolean;
    push: boolean;
}

export interface NotificationGroup {
    title: string;
    items: NotificationSetting[];
}

export const NOTIFICATION_GROUPS: NotificationGroup[] = [
    {
        title: 'Orders',
        items: [
            { id: 'new-order', label: 'New order', hint: 'Every paid order, with its total.', enabled: true, email: false, push: true },
            { id: 'late-order', label: 'Late shipment', hint: 'An order not handed to the carrier after 48 h.', enabled: true, email: true, push: true },
            { id: 'refund', label: 'Refund request', hint: 'A customer asks for a refund.', enabled: true, email: true, push: false }
        ]
    },
    {
        title: 'Stock',
        items: [
            { id: 'low-stock', label: 'Low stock', hint: 'A product falls below its threshold.', enabled: true, email: true, push: false },
            { id: 'out-of-stock', label: 'Out of stock', hint: 'A product can no longer be sold.', enabled: true, email: true, push: true },
            { id: 'delivery', label: 'Supplier delivery', hint: 'A purchase order is received.', enabled: false, email: false, push: false }
        ]
    },
    {
        title: 'Customers and AI assistant',
        items: [
            { id: 'review', label: 'New review', hint: 'Reviews of 3 stars or less come first.', enabled: true, email: false, push: true },
            { id: 'suggestion', label: 'Assistant suggestions', hint: 'Restocks and replies waiting for your approval.', enabled: true, email: false, push: true }
        ]
    }
];

export interface Session {
    id: string;
    device: string;
    place: string;
    lastActive: string;
    current?: boolean;
}

export const SESSIONS: Session[] = [
    { id: 's1', device: 'Firefox on Fedora laptop', place: 'Paris, France', lastActive: 'This device', current: true },
    { id: 's2', device: 'Safari on iPhone 16', place: 'Paris, France', lastActive: '2 h ago' },
    { id: 's3', device: 'Chrome on showroom iPad', place: 'Paris 11e, France', lastActive: 'Yesterday' },
    { id: 's4', device: 'Edge on Windows', place: 'Lyon, France', lastActive: '9 days ago' }
];

/** The logo the shop has today: a monogram, as an SVG data URL so the demo needs no asset. */
export const CURRENT_LOGO =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="#f3efe7"/><circle cx="240" cy="160" r="104" fill="#2f4fd8"/><text x="240" y="190" font-family="Georgia, serif" font-size="92" fill="#ffffff" text-anchor="middle">MS</text></svg>'
    );
