import type { FileManagerMemoryNode } from '@exhaustive-ui/core/filemanager';

/** Storage included in the shop plan, in bytes. */
export const STORAGE_QUOTA = 5 * 1024 ** 3;

const PDF = '/demo/pdf/sample.pdf';
const VIDEO = '/demo/media/sample.mp4';

/**
 * What a seeded file shows when it is opened: the demo has no real invoices or photos of the shop, so every PDF opens
 * the sample PDF, every photo its picture of the docs assets and every video the demo clip.
 */
export const PREVIEW_SOURCES: Record<string, string> = {};

const pdf = (name: string, size: number, modified: string): FileManagerMemoryNode => {
    PREVIEW_SOURCES[name] = PDF;
    return { name, size, modified, mimeType: 'application/pdf' };
};

const photo = (name: string, image: number, size: number, modified: string): FileManagerMemoryNode => {
    PREVIEW_SOURCES[name] = `/demo/galleria/galleria${image}.jpg`;
    return { name, size, modified, mimeType: 'image/jpeg', thumbnail: `/demo/galleria/galleria${image}s.jpg` };
};

const video = (name: string, size: number, modified: string): FileManagerMemoryNode => {
    PREVIEW_SOURCES[name] = VIDEO;
    return { name, size, modified, mimeType: 'video/mp4', thumbnail: '/demo/media/poster.jpg' };
};

export const FILE_TREE: FileManagerMemoryNode[] = [
    {
        name: 'Invoices',
        modified: '2026-12-05T11:18',
        children: [
            pdf('INV-2026-1187 Lin & Co.pdf', 184_200, '2026-12-05T11:18'),
            pdf('INV-2026-1179 Atelier Terre Douce.pdf', 201_400, '2026-12-01T11:18'),
            pdf('INV-2026-1162 Rotin Riviera.pdf', 176_900, '2026-11-24T11:18'),
            pdf('INV-2026-1150 Verre Soufflé.pdf', 158_300, '2026-11-18T14:05'),
            { name: 'VAT return Q3 2026.xlsx', size: 48_600, modified: '2026-10-20T16:30' }
        ]
    },
    {
        name: 'Product sheets',
        modified: '2026-12-02T08:55',
        children: [
            pdf('Dune vase - product sheet.pdf', 1_240_000, '2026-12-02T08:55'),
            pdf('Halo floor lamp - product sheet.pdf', 1_580_000, '2026-11-29T08:55'),
            pdf('Bouclé armchair - product sheet.pdf', 2_120_000, '2026-11-21T08:55'),
            pdf('Atlas rug - care guide.pdf', 640_000, '2026-11-10T11:18')
        ]
    },
    {
        name: 'Photos',
        modified: '2026-12-06T08:55',
        children: [
            photo('Winter lookbook - lake.jpg', 1, 4_820_000, '2026-12-06T08:55'),
            photo('Winter lookbook - cabin.jpg', 2, 5_110_000, '2026-12-06T08:55'),
            photo('Newsletter header - dawn.jpg', 3, 3_640_000, '2026-11-30T09:12'),
            photo('Instagram - mountain light.jpg', 4, 2_970_000, '2026-11-26T14:05'),
            photo('Homepage banner - forest.jpg', 5, 6_250_000, '2026-11-15T08:55')
        ]
    },
    {
        name: 'Contracts',
        modified: '2026-11-28T08:55',
        children: [
            pdf('Showroom lease - rue de Charonne.pdf', 3_420_000, '2026-01-12T10:40'),
            pdf('Lin & Co - supply agreement 2026.pdf', 860_000, '2026-02-03T08:55'),
            pdf('Rotin Riviera - supplier contract (to sign).pdf', 920_000, '2026-11-28T08:55'),
            pdf('Colissimo - carrier terms.pdf', 410_000, '2026-03-17T14:05')
        ]
    },
    {
        name: 'Videos',
        modified: '2026-12-04T14:05',
        children: [video('Showroom tour - December.mp4', 486_000_000, '2026-12-04T14:05'), video('Dune vase - unboxing.mp4', 212_000_000, '2026-11-20T11:18'), video('Halo lamp - how to assemble.mp4', 348_000_000, '2026-10-30T11:18')]
    },
    { name: 'Price list 2027.xlsx', size: 96_400, modified: '2026-12-07T08:55' },
    { name: 'Opening hours - holidays.txt', content: 'Showroom closed on 25 December and 1 January.', modified: '2026-12-03T09:12' }
];
