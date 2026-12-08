import { Category, PRODUCTS, Product } from '../data/dashboard-data';

/** Extra mock data of the inventory screen: variants, sales and settings per product. Deterministic, no Math.random. */

export interface Variant {
    id: string;
    productId: string;
    sku: string;
    name: string;
    color: string;
    stock: number;
    threshold: number;
    price: number;
}

export interface ProductDetails {
    product: Product;
    ean: string;
    url: string;
    variants: Variant[];
    sales: number[];
    reorderPoint: number;
    reorderQuantity: number;
    safetyDays: number;
    tags: string[];
    /** The shop shows the retouched picture (true) or the original shot. */
    retouched: boolean;
}

export type StockStatus = 'In stock' | 'Low' | 'Out';

export const STOCK_SEVERITY: Record<StockStatus, 'info' | 'warn' | 'danger'> = {
    'In stock': 'info',
    Low: 'warn',
    Out: 'danger'
};

export const stockStatus = (stock: number, threshold: number): StockStatus => (stock <= 0 ? 'Out' : stock < threshold ? 'Low' : 'In stock');

function seeded(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}

const rnd = seeded(7);

/** Variants of every product: [name, hex color, share of the stock, price delta]. */
const VARIANTS: Record<string, [string, string, number, number][]> = {
    p1: [
        ['Sand, small', '#d8c3a0', 0.5, -20],
        ['Sand, large', '#d8c3a0', 0.21, 0],
        ['Charcoal, large', '#4a4744', 0.29, 0]
    ],
    p2: [
        ['Natural, Ø 45 cm', '#c8a46e', 0.6, 0],
        ['Natural, Ø 60 cm', '#c8a46e', 0.4, 40]
    ],
    p3: [
        ['Oat, 45×45', '#e3d7c1', 0.4, 0],
        ['Terracotta, 45×45', '#c06a45', 0.35, 0],
        ['Sage, 50×50', '#9aa98a', 0.25, 6]
    ],
    p4: [
        ['Ivory, 160×230', '#efe8da', 0.67, 0],
        ['Sand, 160×230', '#d8c3a0', 0.33, 0]
    ],
    p5: [
        ['Oak, 50×80', '#b98b5a', 0.56, 0],
        ['Oak, 70×120', '#b98b5a', 0.44, 60]
    ],
    p6: [
        ['Opal, small', '#f1efe9', 0.55, 0],
        ['Smoke, small', '#8c8a90', 0.45, 10]
    ],
    p7: [
        ['Stone, Ø 18 cm', '#a9a39a', 0.5, 0],
        ['Ink, Ø 18 cm', '#2f3a55', 0.5, 0]
    ],
    p8: [
        ['Cream', '#efe6d3', 0.67, 0],
        ['Moss', '#7d8160', 0.33, 0]
    ],
    p9: [['Natural oak', '#b98b5a', 1, 0]],
    p10: [
        ['Clay', '#c47e5a', 0.5, 0],
        ['Sage', '#9aa98a', 0.3, 0],
        ['Ecru', '#ece3cf', 0.2, 0]
    ],
    p11: [
        ['Brass, Ø 60 cm', '#c9a24a', 0.64, 0],
        ['Brass, Ø 80 cm', '#c9a24a', 0.36, 70]
    ],
    p12: [
        ['Travertine, single', '#d9cbb3', 0.6, 0],
        ['Travertine, set of 3', '#d9cbb3', 0.4, 55]
    ]
};

const TAGS: Record<string, string[]> = {
    p1: ['Bestseller', 'Handmade', 'Gift idea'],
    p2: ['Bestseller', 'Natural fibre'],
    p3: ['Linen', 'Washable'],
    p4: ['Wool', 'Made in France'],
    p5: ['Solid oak'],
    p6: ['Glass', 'Gift idea'],
    p7: ['Handmade', 'Back in January'],
    p8: ['Showroom favourite'],
    p9: ['Solid oak', 'Made in France'],
    p10: ['Linen', 'Winter'],
    p11: ['Brass'],
    p12: ['Gift idea', 'Stone']
};

const splitStock = (total: number, shares: number[]) => {
    const values = shares.map((share) => Math.floor(total * share));
    values[0] += total - values.reduce((sum, value) => sum + value, 0);
    return values;
};

export const PRODUCT_DETAILS: ProductDetails[] = PRODUCTS.map((product, index) => {
    const spec = VARIANTS[product.id];
    const stocks = splitStock(
        product.stock,
        spec.map(([, , share]) => share)
    );
    const thresholds = splitStock(
        product.threshold,
        spec.map(([, , share]) => share)
    );
    // The Dune vase charcoal and the Bouclé moss are the low ones, the Pebble bowl is out.
    const variants: Variant[] = spec.map(([name, color, , delta], i) => ({
        id: `${product.id}-v${i + 1}`,
        productId: product.id,
        sku: `${product.sku}-${String(i + 1).padStart(2, '0')}`,
        name,
        color,
        stock: stocks[i],
        threshold: Math.max(1, thresholds[i]),
        price: product.price + delta
    }));
    const pace = Math.max(1, Math.round((product.threshold / 10) * (product.price < 100 ? 2 : 1)));
    const sales = Array.from({ length: 30 }, (_, day) => Math.max(0, Math.round(pace * (0.4 + rnd() * 1.2) * (day > 18 && day < 22 ? 2 : 1))));
    return {
        product,
        ean: `376012345${String(100 + index).slice(-3)}`,
        url: `https://shop.example.com/products/${product.sku.toLowerCase()}`,
        variants,
        sales,
        reorderPoint: Math.round(product.threshold * 1.5),
        reorderQuantity: Math.max(10, Math.round(product.threshold * 4)),
        safetyDays: 7 + (index % 4) * 3,
        tags: TAGS[product.id] ?? [],
        retouched: product.id !== 'p7'
    };
});

export const CATEGORIES: Category[] = ['Lighting', 'Ceramics', 'Textiles', 'Furniture', 'Mirrors'];

/** Base color of the illustration of each product. */
export const ART_COLORS: Record<string, string> = Object.fromEntries(PRODUCT_DETAILS.map((details) => [details.product.id, details.variants[0].color]));
