import type { DiagramEdge, DiagramEdgeType, DiagramHandlePosition, DiagramLayoutOptions, DiagramNode, DiagramXYPosition } from '@exhaustive-ui/core/types/diagram';

/**
 * Path of an edge and the point where its label goes.
 * @group Interface
 */
export interface DiagramEdgePath {
    /**
     * The d attribute of the SVG path.
     */
    path: string;
    /**
     * Middle of the edge, where its label is drawn.
     */
    labelX: number;
    /**
     * Middle of the edge, where its label is drawn.
     */
    labelY: number;
}

const DIRECTIONS: Record<DiagramHandlePosition, DiagramXYPosition> = {
    top: { x: 0, y: -1 },
    right: { x: 1, y: 0 },
    bottom: { x: 0, y: 1 },
    left: { x: -1, y: 0 }
};

const round = (value: number) => Math.round(value * 10) / 10;

const STEP_OFFSET = 20;

const bezierPath = (sx: number, sy: number, sp: DiagramHandlePosition, tx: number, ty: number, tp: DiagramHandlePosition): DiagramEdgePath => {
    const sd = DIRECTIONS[sp];
    const td = DIRECTIONS[tp];
    const distance = Math.hypot(tx - sx, ty - sy);
    const offset = Math.max(30, Math.min(distance * 0.5, 160));
    const c1x = sx + sd.x * offset;
    const c1y = sy + sd.y * offset;
    const c2x = tx + td.x * offset;
    const c2y = ty + td.y * offset;
    // a cubic curve at t = 0.5
    const labelX = (sx + 3 * c1x + 3 * c2x + tx) / 8;
    const labelY = (sy + 3 * c1y + 3 * c2y + ty) / 8;
    return { path: `M${round(sx)},${round(sy)} C${round(c1x)},${round(c1y)} ${round(c2x)},${round(c2y)} ${round(tx)},${round(ty)}`, labelX, labelY };
};

const polyline = (points: DiagramXYPosition[]): DiagramEdgePath => {
    const clean: DiagramXYPosition[] = [];
    for (const point of points) {
        const last = clean[clean.length - 1];
        if (!last || last.x !== point.x || last.y !== point.y) clean.push(point);
    }
    let length = 0;
    for (let i = 1; i < clean.length; i++) length += Math.abs(clean[i].x - clean[i - 1].x) + Math.abs(clean[i].y - clean[i - 1].y);
    // the label goes at half the length of the line
    let rest = length / 2;
    let labelX = clean[0].x;
    let labelY = clean[0].y;
    for (let i = 1; i < clean.length; i++) {
        const segment = Math.abs(clean[i].x - clean[i - 1].x) + Math.abs(clean[i].y - clean[i - 1].y);
        if (segment >= rest) {
            const ratio = segment ? rest / segment : 0;
            labelX = clean[i - 1].x + (clean[i].x - clean[i - 1].x) * ratio;
            labelY = clean[i - 1].y + (clean[i].y - clean[i - 1].y) * ratio;
            break;
        }
        rest -= segment;
    }
    return { path: clean.map((point, index) => `${index ? 'L' : 'M'}${round(point.x)},${round(point.y)}`).join(' '), labelX, labelY };
};

const stepPath = (sx: number, sy: number, sp: DiagramHandlePosition, tx: number, ty: number, tp: DiagramHandlePosition): DiagramEdgePath => {
    const sd = DIRECTIONS[sp];
    const td = DIRECTIONS[tp];
    const out = { x: sx + sd.x * STEP_OFFSET, y: sy + sd.y * STEP_OFFSET };
    const into = { x: tx + td.x * STEP_OFFSET, y: ty + td.y * STEP_OFFSET };
    const sourceHorizontal = sd.x !== 0;
    const targetHorizontal = td.x !== 0;
    const start = { x: sx, y: sy };
    const end = { x: tx, y: ty };
    if (sourceHorizontal && targetHorizontal) {
        const forward = sd.x * (into.x - out.x) >= 0 && sd.x === -td.x;
        if (forward) {
            const midX = (sx + tx) / 2;
            return polyline([start, { x: midX, y: sy }, { x: midX, y: ty }, end]);
        }
        const midY = (sy + ty) / 2;
        return polyline([start, out, { x: out.x, y: midY }, { x: into.x, y: midY }, into, end]);
    }
    if (!sourceHorizontal && !targetHorizontal) {
        const forward = sd.y * (into.y - out.y) >= 0 && sd.y === -td.y;
        if (forward) {
            const midY = (sy + ty) / 2;
            return polyline([start, { x: sx, y: midY }, { x: tx, y: midY }, end]);
        }
        const midX = (sx + tx) / 2;
        return polyline([start, out, { x: midX, y: out.y }, { x: midX, y: into.y }, into, end]);
    }
    // one side is horizontal, the other vertical: a single corner when it lies ahead of both handles
    if (sourceHorizontal) {
        const corner = { x: tx, y: sy };
        if (sd.x * (corner.x - sx) > 0 && td.y * (corner.y - ty) > 0) return polyline([start, corner, end]);
        return polyline([start, out, { x: out.x, y: into.y }, into, end]);
    }
    const corner = { x: sx, y: ty };
    if (sd.y * (corner.y - sy) > 0 && td.x * (corner.x - tx) > 0) return polyline([start, corner, end]);
    return polyline([start, out, { x: into.x, y: out.y }, into, end]);
};

/**
 * Path of an edge between two handles.
 * @param {DiagramEdgeType} type - shape of the edge.
 * @param {DiagramXYPosition} source - point of the source handle.
 * @param {DiagramHandlePosition} sourcePosition - side of the source handle.
 * @param {DiagramXYPosition} target - point of the target handle.
 * @param {DiagramHandlePosition} targetPosition - side of the target handle.
 * @group Function
 */
export function getDiagramEdgePath(type: DiagramEdgeType, source: DiagramXYPosition, sourcePosition: DiagramHandlePosition, target: DiagramXYPosition, targetPosition: DiagramHandlePosition): DiagramEdgePath {
    if (type === 'straight') {
        return { path: `M${round(source.x)},${round(source.y)} L${round(target.x)},${round(target.y)}`, labelX: (source.x + target.x) / 2, labelY: (source.y + target.y) / 2 };
    }
    if (type === 'step') {
        return stepPath(source.x, source.y, sourcePosition, target.x, target.y, targetPosition);
    }
    return bezierPath(source.x, source.y, sourcePosition, target.x, target.y, targetPosition);
}

const DEFAULT_SIZE = { width: 160, height: 48 };

/**
 * Places the nodes in layers that follow the edges, from left to right or from top to bottom: each node goes one layer after the furthest node that leads to it, and the nodes of a layer are ordered to limit the crossings. Edges that close a cycle are ignored. Returns new nodes with new positions, in the order of the given nodes.
 * @param {DiagramNode[]} nodes - nodes to place.
 * @param {DiagramEdge[]} edges - edges between the nodes.
 * @param {DiagramLayoutOptions} options - direction, gaps and sizes.
 * @group Function
 */
export function layoutDiagram<T = any>(nodes: DiagramNode<T>[], edges: DiagramEdge[], options: DiagramLayoutOptions = {}): DiagramNode<T>[] {
    const horizontal = (options.direction ?? 'horizontal') === 'horizontal';
    const layerGap = options.layerGap ?? 80;
    const nodeGap = options.nodeGap ?? 40;
    const origin = options.origin ?? { x: 0, y: 0 };
    const sizeOption = options.nodeSize ?? DEFAULT_SIZE;
    const sizeOf = (node: DiagramNode<T>) => {
        const fallback = typeof sizeOption === 'function' ? sizeOption(node) : sizeOption;
        return { width: node.width ?? fallback.width, height: node.height ?? fallback.height };
    };
    const ids = new Set(nodes.map((node) => node.id));
    const outgoing = new Map<string, string[]>(nodes.map((node) => [node.id, []]));
    for (const edge of edges) {
        if (edge.source !== edge.target && ids.has(edge.source) && ids.has(edge.target)) outgoing.get(edge.source)!.push(edge.target);
    }

    // depth first search from each node in order: an edge to a node still on the stack closes a cycle and is dropped
    const state = new Map<string, 1 | 2>();
    const kept = new Map<string, string[]>(nodes.map((node) => [node.id, []]));
    for (const node of nodes) {
        if (state.has(node.id)) continue;
        const stack: { id: string; index: number }[] = [{ id: node.id, index: 0 }];
        state.set(node.id, 1);
        while (stack.length) {
            const top = stack[stack.length - 1];
            const next = outgoing.get(top.id)![top.index++];
            if (next === undefined) {
                state.set(top.id, 2);
                stack.pop();
                continue;
            }
            const seen = state.get(next);
            if (seen === 1) continue;
            kept.get(top.id)!.push(next);
            if (!seen) {
                state.set(next, 1);
                stack.push({ id: next, index: 0 });
            }
        }
    }

    // longest path layering in topological order
    const incoming = new Map<string, string[]>(nodes.map((node) => [node.id, []]));
    const degree = new Map<string, number>(nodes.map((node) => [node.id, 0]));
    for (const [source, targets] of kept) {
        for (const target of targets) {
            incoming.get(target)!.push(source);
            degree.set(target, degree.get(target)! + 1);
        }
    }
    const layerOf = new Map<string, number>();
    const queue = nodes.filter((node) => degree.get(node.id) === 0).map((node) => node.id);
    for (const id of queue) layerOf.set(id, 0);
    for (let i = 0; i < queue.length; i++) {
        const id = queue[i];
        for (const target of kept.get(id)!) {
            layerOf.set(target, Math.max(layerOf.get(target) ?? 0, layerOf.get(id)! + 1));
            degree.set(target, degree.get(target)! - 1);
            if (degree.get(target) === 0) queue.push(target);
        }
    }
    const layers: string[][] = [];
    for (const node of nodes) {
        const layer = layerOf.get(node.id) ?? 0;
        (layers[layer] ??= []).push(node.id);
    }

    // order each layer by the mean place of the nodes that lead to it, two sweeps
    for (let sweep = 0; sweep < 2; sweep++) {
        for (let l = 1; l < layers.length; l++) {
            const previous = new Map((layers[l - 1] ?? []).map((id, index) => [id, index]));
            const current = layers[l] ?? [];
            const weight = new Map(
                current.map((id, index) => {
                    const places = incoming
                        .get(id)!
                        .map((source) => previous.get(source))
                        .filter((place): place is number => place !== undefined);
                    return [id, places.length ? places.reduce((sum, place) => sum + place, 0) / places.length : index];
                })
            );
            layers[l] = [...current].sort((a, b) => weight.get(a)! - weight.get(b)!);
        }
    }

    const byId = new Map(nodes.map((node) => [node.id, node]));
    const positions = new Map<string, DiagramXYPosition>();
    const breadth = (layer: string[]) => layer.reduce((sum, id) => sum + (horizontal ? sizeOf(byId.get(id)!).height : sizeOf(byId.get(id)!).width), 0) + nodeGap * Math.max(0, layer.length - 1);
    const widest = Math.max(0, ...layers.map((layer) => breadth(layer ?? [])));
    let depth = 0;
    for (const layer of layers) {
        if (!layer?.length) continue;
        const thickness = Math.max(...layer.map((id) => (horizontal ? sizeOf(byId.get(id)!).width : sizeOf(byId.get(id)!).height)));
        let along = (widest - breadth(layer)) / 2;
        for (const id of layer) {
            const size = sizeOf(byId.get(id)!);
            positions.set(id, horizontal ? { x: origin.x + depth, y: origin.y + along } : { x: origin.x + along, y: origin.y + depth });
            along += (horizontal ? size.height : size.width) + nodeGap;
        }
        depth += thickness + layerGap;
    }
    return nodes.map((node) => {
        const position = positions.get(node.id)!;
        return position.x === node.position?.x && position.y === node.position?.y ? node : { ...node, position: { x: Math.round(position.x), y: Math.round(position.y) } };
    });
}
