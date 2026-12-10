/**
 * A minimal ZIP writer: no directories, no encryption, no ZIP64 (archives below 4 GB). The entries are deflated with the
 * `CompressionStream('deflate-raw')` of the platform when it exists and stored otherwise.
 */

/** One file of a ZIP archive. */
export interface ZipEntry {
    /** Path of the file inside the archive, with forward slashes. */
    name: string;
    /** Content of the file; a string is encoded in UTF-8. */
    data: Uint8Array | string;
}

/** Compression of the entries of a ZIP archive. */
export type ZipCompression = 'deflate' | 'store';

let crcTable: Uint32Array | undefined;

function getCrcTable(): Uint32Array {
    if (!crcTable) {
        crcTable = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            crcTable[n] = c >>> 0;
        }
    }

    return crcTable;
}

/** CRC-32 (IEEE 802.3) checksum of `data`, as used by ZIP. */
export function crc32(data: Uint8Array): number {
    const table = getCrcTable();
    let crc = 0xffffffff;
    for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);

    return (crc ^ 0xffffffff) >>> 0;
}

/** Whether the platform can deflate with `CompressionStream('deflate-raw')`. */
export function canDeflate(): boolean {
    if (typeof CompressionStream === 'undefined') return false;
    try {
        new CompressionStream('deflate-raw' as CompressionFormat);

        return true;
    } catch {
        return false;
    }
}

async function deflateRaw(data: Uint8Array): Promise<Uint8Array> {
    const stream = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream('deflate-raw' as CompressionFormat));

    return new Uint8Array(await new Response(stream).arrayBuffer());
}

interface PreparedEntry {
    name: Uint8Array;
    data: Uint8Array;
    method: 0 | 8;
    crc: number;
    size: number;
}

const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01, a fixed date keeps the output reproducible

function concat(chunks: Uint8Array[]): Uint8Array {
    const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.length;
    }

    return result;
}

function assemble(entries: PreparedEntry[]): Uint8Array {
    const chunks: Uint8Array[] = [];
    const central: Uint8Array[] = [];
    let offset = 0;

    for (const entry of entries) {
        const local = new Uint8Array(30 + entry.name.length);
        const view = new DataView(local.buffer);
        view.setUint32(0, 0x04034b50, true);
        view.setUint16(4, 20, true); // version needed to extract: 2.0
        view.setUint16(6, 0x0800, true); // bit 11: UTF-8 names
        view.setUint16(8, entry.method, true);
        view.setUint16(10, 0, true); // time
        view.setUint16(12, DOS_DATE, true);
        view.setUint32(14, entry.crc, true);
        view.setUint32(18, entry.data.length, true);
        view.setUint32(22, entry.size, true);
        view.setUint16(26, entry.name.length, true);
        view.setUint16(28, 0, true);
        local.set(entry.name, 30);

        const header = new Uint8Array(46 + entry.name.length);
        const centralView = new DataView(header.buffer);
        centralView.setUint32(0, 0x02014b50, true);
        centralView.setUint16(4, 20, true); // version made by
        centralView.setUint16(6, 20, true);
        centralView.setUint16(8, 0x0800, true);
        centralView.setUint16(10, entry.method, true);
        centralView.setUint16(12, 0, true);
        centralView.setUint16(14, DOS_DATE, true);
        centralView.setUint32(16, entry.crc, true);
        centralView.setUint32(20, entry.data.length, true);
        centralView.setUint32(24, entry.size, true);
        centralView.setUint16(28, entry.name.length, true);
        // extra length, comment length, disk number, internal and external attributes stay 0
        centralView.setUint32(42, offset, true);
        header.set(entry.name, 46);

        chunks.push(local, entry.data);
        central.push(header);
        offset += local.length + entry.data.length;
    }

    const centralSize = central.reduce((sum, chunk) => sum + chunk.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, entries.length, true);
    endView.setUint16(10, entries.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);

    return concat([...chunks, ...central, end]);
}

function encode(entry: ZipEntry): { name: Uint8Array; data: Uint8Array } {
    const encoder = new TextEncoder();

    return { name: encoder.encode(entry.name), data: typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data };
}

/** Builds a ZIP archive with stored (uncompressed) entries, synchronously. */
export function zipSync(entries: ZipEntry[]): Uint8Array {
    return assemble(
        entries.map((entry) => {
            const { name, data } = encode(entry);

            return { name, data, method: 0, crc: crc32(data), size: data.length };
        })
    );
}

/** Builds a ZIP archive, deflating the entries when the platform can and `compression` is not `'store'`. */
export async function zip(entries: ZipEntry[], compression: ZipCompression = 'deflate'): Promise<Uint8Array> {
    if (compression === 'store' || !canDeflate()) return zipSync(entries);

    const prepared = await Promise.all(
        entries.map(async (entry): Promise<PreparedEntry> => {
            const { name, data } = encode(entry);
            const deflated = await deflateRaw(data);
            // Tiny parts can grow when deflated: store them
            const stored = deflated.length >= data.length;

            return { name, data: stored ? data : deflated, method: stored ? 0 : 8, crc: crc32(data), size: data.length };
        })
    );

    return assemble(prepared);
}

/** Inflates raw deflate data, giving up past `limit` bytes so that a small archive can not fill the memory. */
async function inflateRaw(data: Uint8Array, limit: number): Promise<Uint8Array> {
    if (typeof DecompressionStream === 'undefined') throw new Error('DecompressionStream is not available');
    const reader = new Blob([data as BlobPart])
        .stream()
        .pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat))
        .getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > limit) {
            await reader.cancel();
            throw new Error('ZIP archive too large');
        }
        chunks.push(value);
    }
    const result = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.byteLength;
    }

    return result;
}

/**
 * Reads the files of a ZIP archive: stored entries, and deflated ones inflated with the `DecompressionStream('deflate-raw')` of the platform.
 * No encryption, no ZIP64.
 * @param bytes - The archive.
 * @param options - `maxSize`: largest total size of the files once inflated, 512 MB by default.
 * @returns The files, by path.
 * @throws When the data is not a ZIP archive, an entry uses another compression, or the files are larger than `maxSize`.
 */
export async function unzip(bytes: Uint8Array, options: { maxSize?: number } = {}): Promise<Map<string, Uint8Array>> {
    let room = options.maxSize ?? 512 * 1024 * 1024;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // The end of central directory record is in the last 64 KB + 22 bytes
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
            end = i;
            break;
        }
    }
    if (end < 0) throw new Error('Not a ZIP archive');
    const count = view.getUint16(end + 10, true);
    let offset = view.getUint32(end + 16, true);
    const decoder = new TextDecoder();
    const files = new Map<string, Uint8Array>();
    for (let index = 0; index < count; index++) {
        if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('Invalid ZIP central directory');
        const method = view.getUint16(offset + 10, true);
        const compressedSize = view.getUint32(offset + 20, true);
        const nameLength = view.getUint16(offset + 28, true);
        const extraLength = view.getUint16(offset + 30, true);
        const commentLength = view.getUint16(offset + 32, true);
        const localOffset = view.getUint32(offset + 42, true);
        const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
        offset += 46 + nameLength + extraLength + commentLength;
        if (name.endsWith('/')) continue;
        if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('Invalid ZIP entry');
        const dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
        const data = bytes.subarray(dataStart, dataStart + compressedSize);
        let file: Uint8Array;
        if (method === 0) file = data;
        else if (method === 8) file = await inflateRaw(data, room);
        else throw new Error(`Unsupported ZIP compression ${method}`);
        room -= file.byteLength;
        if (room < 0) throw new Error('ZIP archive too large');
        files.set(name, file);
    }

    return files;
}
