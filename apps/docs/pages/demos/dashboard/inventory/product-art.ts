/**
 * Flat illustrations of the products, drawn with simple shapes and served as data URIs, so they work as <img> sources
 * (ImageCompare compares two images). `retouched` draws the clean studio thumbnail, otherwise the raw warehouse shot:
 * grey wall, dull light, tilted, no shadow.
 */

const shade = (color: string, factor = 0.72) => {
    const hex = color.replace('#', '');
    const channel = (i: number) =>
        Math.round(parseInt(hex.slice(i, i + 2), 16) * factor)
            .toString(16)
            .padStart(2, '0');
    return `#${channel(0)}${channel(2)}${channel(4)}`;
};

function shapes(kind: string, c: string): string {
    const d = shade(c);
    switch (kind) {
        case 'vase':
            return `<path d="M48 30 h24 v6 c0 6 14 12 14 32 c0 18 -10 28 -26 28 c-16 0 -26 -10 -26 -28 c0 -20 14 -26 14 -32 z" fill="${c}"/><rect x="48" y="28" width="24" height="5" rx="2" fill="${d}"/>`;
        case 'lamp':
            return `<line x1="60" y1="0" x2="60" y2="42" stroke="${d}" stroke-width="2"/><path d="M26 66 C26 40 94 40 94 66 Z" fill="${c}"/><path d="M30 60 h60 M34 52 h52 M42 45 h36" stroke="${d}" stroke-width="2" opacity="0.6"/><ellipse cx="60" cy="68" rx="10" ry="4" fill="#fff3c4"/>`;
        case 'cushion':
            return `<path d="M26 44 Q60 34 94 44 Q100 66 94 88 Q60 96 26 88 Q20 66 26 44 Z" fill="${c}"/><path d="M60 40 Q62 66 60 92" stroke="${d}" stroke-width="1.5" fill="none" opacity="0.5"/>`;
        case 'rug':
            return `<path d="M14 70 L106 70 L114 96 L6 96 Z" fill="${c}"/><path d="M24 76 L96 76 L101 90 L19 90 Z" fill="none" stroke="${d}" stroke-width="2"/>`;
        case 'mirror':
            return `<path d="M38 96 V46 a22 22 0 0 1 44 0 V96 Z" fill="${c}"/><path d="M43 92 V47 a17 17 0 0 1 34 0 V92 Z" fill="#dfe8f5"/><path d="M50 60 L64 46" stroke="#fff" stroke-width="3" opacity="0.8"/>`;
        case 'bowl':
            return `<path d="M24 66 h72 c0 18 -16 30 -36 30 c-20 0 -36 -12 -36 -30 z" fill="${c}"/><ellipse cx="60" cy="66" rx="36" ry="6" fill="${d}"/>`;
        case 'chair':
            return `<path d="M30 50 C30 30 90 30 90 50 V74 H30 Z" fill="${c}"/><rect x="24" y="66" width="72" height="18" rx="9" fill="${shade(c, 0.92)}"/><path d="M34 84 L32 98 M86 84 L88 98" stroke="${d}" stroke-width="3"/>`;
        case 'table':
            return `<ellipse cx="60" cy="52" rx="32" ry="7" fill="${c}"/><rect x="56" y="56" width="8" height="34" fill="${d}"/><ellipse cx="60" cy="94" rx="18" ry="4" fill="${d}"/>`;
        case 'throw':
            return `<path d="M28 40 H92 V84 Q76 96 60 88 Q44 96 28 84 Z" fill="${c}"/><path d="M36 48 H84 M36 58 H84 M36 68 H84 M36 78 H84" stroke="${d}" stroke-width="1.5" opacity="0.5"/>`;
        default:
            return `<rect x="40" y="56" width="40" height="40" rx="6" fill="${c}"/><rect x="56" y="44" width="8" height="14" rx="2" fill="#f4efe6"/><path d="M60 32 C55 38 56 42 60 44 C64 42 65 38 60 32 Z" fill="#f2b24c"/>`;
    }
}

/** Data URI of the illustration of a product type (vase, lamp, cushion, rug, mirror, bowl, chair, table, throw, candle). */
export function productArt(kind: string, color: string, retouched = true): string {
    const background = retouched
        ? '<rect width="160" height="120" fill="#eef1f8"/><rect y="86" width="160" height="34" fill="#e2e7f3"/><ellipse cx="80" cy="98" rx="36" ry="5" fill="#000" opacity="0.1"/>'
        : '<rect width="160" height="120" fill="#bdb6ab"/><path d="M0 82 L160 92 L160 120 L0 120 Z" fill="#a39b8e"/><rect x="118" y="10" width="28" height="44" fill="#cfc8bc" opacity="0.6"/>';
    const product = `<g transform="translate(20 0)${retouched ? '' : ' rotate(-5 60 70)'}">${shapes(kind, color)}</g>`;
    const dull = retouched ? '' : '<rect width="160" height="120" fill="#3a3a3a" opacity="0.14"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">${background}${product}${dull}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
