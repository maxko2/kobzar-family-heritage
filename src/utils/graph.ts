import type { BranchId, PersonNode, PositionedNode, SingleLink, UnionLink } from '../types/tree';
import { resolveMedia } from '../data/media';
import { makeAvatar } from './avatar';
import { computeTreeLayout } from './layout';

export const COL_STEP = 234;
export const ROW_STEP = 218;
export const CARD_W = 206;
export const CARD_H = 120;
export const PAD_X = 60;
export const PAD_Y = 55;

export interface FamilyGraph {
  nodes: PositionedNode[];
  nodeMap: Record<string, PositionedNode>;
  parentsOf: Record<string, string[]>;
  childrenOf: Record<string, string[]>;
  spouseOf: Record<string, string[]>;
  formerSpouseOf: Record<string, string[]>;
  descendantCount: Record<string, number>;
  maxX: number;
  maxY: number;
}

export function buildGraph(
  rawNodes: PersonNode[],
  unions: UnionLink[],
  singleLinks: SingleLink[]
): FamilyGraph {
  const nodeMap: Record<string, PositionedNode> = {};
  const parentsOf: Record<string, string[]> = {};
  const childrenOf: Record<string, string[]> = {};
  const spouseOf: Record<string, string[]> = {};
  const formerSpouseOf: Record<string, string[]> = {};

  const { colById } = computeTreeLayout(rawNodes, unions, singleLinks);

  const nodes: PositionedNode[] = rawNodes.map(n => {
    const computedCol = colById[n.id] ?? n.col;
    const x = PAD_X + (computedCol - 1) * COL_STEP;
    const y = PAD_Y + (n.gen - 1) * ROW_STEP;
    const fallbackAvatar = makeAvatar(n.initials || 'FM', n.branch);
    const webUrl = resolveMedia(n.mediaKey, n.photo);
    const positioned: PositionedNode = {
      ...n,
      col: computedCol,
      x,
      y,
      fallbackAvatar,
      resolvedPhoto: webUrl || fallbackAvatar,
      hasWebPhoto: Boolean(webUrl && !webUrl.startsWith('data:image/svg'))
    };
    nodeMap[n.id] = positioned;
    parentsOf[n.id] = [];
    childrenOf[n.id] = [];
    spouseOf[n.id] = [];
    formerSpouseOf[n.id] = [];
    return positioned;
  });

  unions.forEach(u => {
    if (!nodeMap[u.p1] || !nodeMap[u.p2]) return;
    if (u.divorced) {
      formerSpouseOf[u.p1].push(u.p2);
      formerSpouseOf[u.p2].push(u.p1);
    } else {
      spouseOf[u.p1].push(u.p2);
      spouseOf[u.p2].push(u.p1);
    }
    u.children.forEach(cid => {
      if (!nodeMap[cid]) return;
      parentsOf[cid].push(u.p1, u.p2);
      childrenOf[u.p1].push(cid);
      childrenOf[u.p2].push(cid);
    });
  });

  singleLinks.forEach(sl => {
    if (!nodeMap[sl.parent]) return;
    sl.children.forEach(cid => {
      if (!nodeMap[cid]) return;
      parentsOf[cid].push(sl.parent);
      childrenOf[sl.parent].push(cid);
    });
  });

  const descendantCount: Record<string, number> = {};
  const countDesc = (id: string, seen = new Set<string>()): number => {
    (childrenOf[id] || []).forEach(c => {
      if (!seen.has(c)) {
        seen.add(c);
        countDesc(c, seen);
      }
    });
    return seen.size;
  };
  nodes.forEach(n => {
    descendantCount[n.id] = countDesc(n.id);
  });

  const maxX = Math.max(...nodes.map(n => n.x)) + CARD_W + 140;
  const maxY = Math.max(...nodes.map(n => n.y)) + CARD_H + 140;

  return { nodes, nodeMap, parentsOf, childrenOf, spouseOf, formerSpouseOf, descendantCount, maxX, maxY };
}

export function computeHiddenSet(
  graph: FamilyGraph,
  collapsedNodes: Set<string>,
  hiddenBranches: Set<BranchId>
): Set<string> {
  const hidden = new Set<string>();
  graph.nodes.forEach(n => {
    if (hiddenBranches.has(n.branch)) hidden.add(n.id);
  });
  const desc = new Set<string>();
  const walk = (id: string) => {
    (graph.childrenOf[id] || []).forEach(c => {
      if (!desc.has(c)) {
        desc.add(c);
        hidden.add(c);
        walk(c);
      }
    });
  };
  collapsedNodes.forEach(cid => walk(cid));

  desc.forEach(d => {
    const allSp = [...(graph.spouseOf[d] || []), ...(graph.formerSpouseOf[d] || [])];
    allSp.forEach(s => {
      if ((graph.parentsOf[s] || []).length === 0) {
        const sPartners = [...(graph.spouseOf[s] || []), ...(graph.formerSpouseOf[s] || [])];
        if (sPartners.every(x => hidden.has(x))) hidden.add(s);
      }
    });
  });

  return hidden;
}

export function getBloodlineSet(graph: FamilyGraph, id: string): Set<string> {
  const set = new Set<string>([id]);
  const up = [id];
  const down = [id];
  while (up.length) {
    const c = up.pop()!;
    (graph.parentsOf[c] || []).forEach(p => {
      if (!set.has(p)) {
        set.add(p);
        up.push(p);
      }
    });
  }
  while (down.length) {
    const c = down.pop()!;
    (graph.childrenOf[c] || []).forEach(k => {
      if (!set.has(k)) {
        set.add(k);
        down.push(k);
      }
    });
  }
  (graph.spouseOf[id] || []).forEach(s => set.add(s));
  (graph.formerSpouseOf[id] || []).forEach(s => set.add(s));
  return set;
}
