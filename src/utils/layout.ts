import type { BranchId, PersonNode, SingleLink, UnionLink } from '../types/tree';

/**
 * Automatic Hierarchical Pedigree Layout Engine
 *
 * Guarantees:
 * 1. Spouses (including multi-marriage chains) stay tightly paired (SPOUSE_GAP).
 * 2. Siblings of the same parent/union form an atomic contiguous block —
 *    cousins or unrelated families can NEVER be inserted between siblings.
 * 3. Every generation is ordered by parent barycenter to minimize crossings,
 *    with bottom-up subtree sizing & top-down centering.
 * 4. Strict non-overlap projection guarantees >= MIN_UNIT_GAP between every
 *    adjacent pair of cards in every generation.
 */

export const SPOUSE_GAP = 1.16;      // Tight visual coupling between spouses (ring fits cleanly)
export const SIBLING_GAP = 1.28;     // Clear spacing between adjacent sibling units
export const FAMILY_GAP = 1.62;      // Distinct breathing room between different nuclear families
const BRANCH_ORDER: Record<BranchId, number> = {
  kobzar: 0,
  lithuania: 1,
  malamud: 2,
  shub: 3,
  levin: 4
};

interface MarriageUnit {
  id: string;
  gen: number;
  members: string[]; // Ordered left-to-right
  width: number;     // Center-to-center distance from first member to last member
  x: number;         // Leftmost member's col position
  hint: number;      // Tie-breaker from input col / branch order
}

interface SiblingBlock {
  id: string;
  gen: number;
  units: MarriageUnit[];
  x: number;
  width: number;
  hint: number;
}

export interface LayoutResult {
  colById: Record<string, number>;
}

export function computeTreeLayout(
  rawNodes: PersonNode[],
  unions: UnionLink[],
  singleLinks: SingleLink[]
): LayoutResult {
  const nodeById: Record<string, PersonNode> = {};
  const byGen: Record<number, PersonNode[]> = {};
  const parentsOf: Record<string, string[]> = {};
  const childrenOf: Record<string, string[]> = {};
  const spouseAdj: Record<string, { partner: string; divorced: boolean; order: number }[]> = {};

  rawNodes.forEach(n => {
    nodeById[n.id] = n;
    (byGen[n.gen] = byGen[n.gen] || []).push(n);
    parentsOf[n.id] = [];
    childrenOf[n.id] = [];
    spouseAdj[n.id] = [];
  });

  unions.forEach((u, idx) => {
    if (!nodeById[u.p1] || !nodeById[u.p2]) return;
    spouseAdj[u.p1].push({ partner: u.p2, divorced: !!u.divorced, order: idx });
    spouseAdj[u.p2].push({ partner: u.p1, divorced: !!u.divorced, order: idx });
    u.children.forEach(cid => {
      if (!nodeById[cid]) return;
      parentsOf[cid].push(u.p1, u.p2);
      childrenOf[u.p1].push(cid);
      childrenOf[u.p2].push(cid);
    });
  });

  singleLinks.forEach(sl => {
    if (!nodeById[sl.parent]) return;
    sl.children.forEach(cid => {
      if (!nodeById[cid]) return;
      parentsOf[cid].push(sl.parent);
      childrenOf[sl.parent].push(cid);
    });
  });

  const gens = Object.keys(byGen)
    .map(Number)
    .sort((a, b) => a - b);

  // ---------------------------------------------------------------------------
  // Phase 1: Build Marriage Units (connected components of spouse edges per gen)
  // ---------------------------------------------------------------------------
  const unitOfNode: Record<string, MarriageUnit> = {};
  const unitsByGen: Record<number, MarriageUnit[]> = {};

  // Helper: initial position hint for tie-breaking
  const nodeHint = (id: string): number => {
    const n = nodeById[id];
    return n.col ?? BRANCH_ORDER[n.branch] * 10;
  };

  // Maintain provisional X for every node as we go top-down
  const xOf: Record<string, number> = {};
  rawNodes.forEach(n => {
    xOf[n.id] = nodeHint(n.id);
  });

  const parentXOf = (id: string): number | null => {
    const ps = parentsOf[id];
    if (!ps || ps.length === 0) return null;
    return ps.reduce((s, p) => s + xOf[p], 0) / ps.length;
  };

  for (const g of gens) {
    const visited = new Set<string>();
    const gUnits: MarriageUnit[] = [];
    const sortedNodes = [...byGen[g]].sort((a, b) => nodeHint(a.id) - nodeHint(b.id));

    for (const n of sortedNodes) {
      if (visited.has(n.id)) continue;
      // BFS within same generation along spouse edges
      const comp: string[] = [];
      const q = [n.id];
      visited.add(n.id);
      while (q.length) {
        const cur = q.shift()!;
        comp.push(cur);
        for (const e of spouseAdj[cur]) {
          if (nodeById[e.partner]?.gen === g && !visited.has(e.partner)) {
            visited.add(e.partner);
            q.push(e.partner);
          }
        }
      }

      // Order members inside the marriage chain cleanly
      let ordered: string[];
      if (comp.length === 1) {
        ordered = comp;
      } else if (comp.length === 2) {
        const [a, b] = comp;
        const pa = parentXOf(a);
        const pb = parentXOf(b);
        if (pa !== null && pb !== null && Math.abs(pa - pb) > 0.01) {
          ordered = pa < pb ? [a, b] : [b, a];
        } else {
          // Keep natural left-to-right hint order (e.g., Fima–Sonya, Vadim–Yulia)
          ordered = nodeHint(a) <= nodeHint(b) ? [a, b] : [b, a];
        }
      } else {
        // Multi-marriage chain (e.g., Vyacheslav 💔 Ina 💍 Alexander Khazanov):
        // Find endpoints (degree 1 in same-gen spouse graph) and pick the leftmost one as start.
        const sameGenDeg = (id: string) =>
          spouseAdj[id].filter(e => nodeById[e.partner]?.gen === g).length;
        const endpoints = comp.filter(id => sameGenDeg(id) === 1);
        const start = (endpoints.length ? endpoints : comp).sort((a, b) => {
          const pa = parentXOf(a);
          const pb = parentXOf(b);
          if (pa !== null && pb === null) return -1;
          if (pa === null && pb !== null) return 1;
          if (pa !== null && pb !== null && Math.abs(pa - pb) > 0.01) return pa - pb;
          return nodeHint(a) - nodeHint(b);
        })[0];

        ordered = [];
        const walked = new Set<string>();
        let cur: string | undefined = start;
        while (cur) {
          ordered.push(cur);
          walked.add(cur);
          const nextPartner: string | undefined = spouseAdj[cur]
            .map(e => e.partner)
            .find(p => nodeById[p]?.gen === g && !walked.has(p));
          cur = nextPartner;
        }
        // Append any leftover in weird cyclic/star cases
        comp.forEach(id => {
          if (!walked.has(id)) ordered.push(id);
        });
      }

      const unit: MarriageUnit = {
        id: `U_${ordered[0]}`,
        gen: g,
        members: ordered,
        width: (ordered.length - 1) * SPOUSE_GAP,
        x: Math.min(...ordered.map(nodeHint)),
        hint: ordered.reduce((s, id) => s + nodeHint(id), 0) / ordered.length
      };
      ordered.forEach(id => {
        unitOfNode[id] = unit;
      });
      gUnits.push(unit);
    }
    unitsByGen[g] = gUnits;
  }

  // ---------------------------------------------------------------------------
  // Phase 2: Build Atomic Sibling Blocks per Generation
  // All sibling units of the same parent/union stay strictly contiguous.
  // Bridged sibling groups (e.g., Valentin & Olga bridging Grigory's kids and
  // Israel's kids) merge seamlessly along their shared bridge unit.
  // ---------------------------------------------------------------------------
  const blocksByGen: Record<number, SiblingBlock[]> = {};
  const blockOfUnit: Record<string, SiblingBlock> = {};

  // Collect raw sibling lists (union children + singleLink children)
  const rawSiblingLists: { children: string[]; parentIds: string[] }[] = [];
  unions.forEach(u => {
    if (u.children.length > 0) {
      rawSiblingLists.push({ children: u.children, parentIds: [u.p1, u.p2] });
    }
  });
  singleLinks.forEach(sl => {
    if (sl.children.length > 0) {
      rawSiblingLists.push({ children: sl.children, parentIds: [sl.parent] });
    }
  });

  const unitWidthSpan = (units: MarriageUnit[]): number => {
    if (units.length === 0) return 0;
    let total = 0;
    units.forEach((u, i) => {
      total += u.width;
      if (i > 0) total += SIBLING_GAP;
    });
    return total;
  };

  for (const g of gens) {
    const gUnits = unitsByGen[g];
    const unitById: Record<string, MarriageUnit> = Object.fromEntries(gUnits.map(u => [u.id, u]));

    // Build ordered unit sequences for each sibling group whose children are in generation g
    const sequences: MarriageUnit[][] = [];
    for (const sList of rawSiblingLists) {
      const seenU = new Set<string>();
      const seq: MarriageUnit[] = [];
      // Preserve sibling order sorted by hint (or definition order)
      const kidsInGen = sList.children.filter(cid => nodeById[cid]?.gen === g);
      kidsInGen.forEach(cid => {
        const u = unitOfNode[cid];
        if (u && !seenU.has(u.id)) {
          seenU.add(u.id);
          seq.push(u);
        }
      });
      if (seq.length > 0) {
        sequences.push(seq);
      }
    }

    // Merge sequences that share a bridge unit (e.g., [Fima-Sonya, Valentin-Olga] + [Valentin-Olga, Aleksei, ...])
    const chains: MarriageUnit[][] = [];
    // Sort sequences by average parent hint so left-to-right merging is deterministic
    sequences.sort((a, b) => {
      const ha = a.reduce((s, u) => s + u.hint, 0) / a.length;
      const hb = b.reduce((s, u) => s + u.hint, 0) / b.length;
      return ha - hb;
    });

    for (const seq of sequences) {
      // Check if any existing chain overlaps with seq
      let merged = false;
      for (const ch of chains) {
        const overlap = seq.filter(u => ch.some(cu => cu.id === u.id));
        if (overlap.length > 0) {
          // If seq is a subset of ch, nothing to add
          const extras = seq.filter(u => !ch.some(cu => cu.id === u.id));
          if (extras.length > 0) {
            const firstOverlapIdxInCh = ch.findIndex(cu => cu.id === overlap[0].id);
            const firstOverlapIdxInSeq = seq.findIndex(su => su.id === overlap[0].id);
            const before = seq.slice(0, firstOverlapIdxInSeq).filter(u => !ch.some(cu => cu.id === u.id));
            const after = seq.slice(firstOverlapIdxInSeq + 1).filter(u => !ch.some(cu => cu.id === u.id));
            // Insert before/after the bridge unit cleanly
            if (before.length) ch.splice(firstOverlapIdxInCh, 0, ...before);
            const updatedIdx = ch.findIndex(cu => cu.id === overlap[overlap.length - 1].id);
            if (after.length) ch.splice(updatedIdx + 1, 0, ...after);
          }
          merged = true;
          break;
        }
      }
      if (!merged) {
        chains.push([...seq]);
      }
    }

    // Any remaining standalone units in gen g (roots or unparented spouses) become 1-unit blocks
    const assigned = new Set<string>();
    chains.forEach(ch => ch.forEach(u => assigned.add(u.id)));
    gUnits.forEach(u => {
      if (!assigned.has(u.id)) {
        chains.push([u]);
      }
    });

    // Deduplicate safety (ensure every unit in g appears exactly once)
    const finalSeen = new Set<string>();
    const gBlocks: SiblingBlock[] = [];
    chains.forEach((ch, idx) => {
      const clean = ch.filter(u => unitById[u.id] && !finalSeen.has(u.id));
      clean.forEach(u => finalSeen.add(u.id));
      if (!clean.length) return;
      const block: SiblingBlock = {
        id: `B_${g}_${idx}_${clean[0].id}`,
        gen: g,
        units: clean,
        x: 0,
        width: unitWidthSpan(clean),
        hint: clean.reduce((s, u) => s + u.hint, 0) / clean.length
      };
      clean.forEach(u => {
        blockOfUnit[u.id] = block;
      });
      gBlocks.push(block);
    });

    blocksByGen[g] = gBlocks;
  }

  // Helper: sync unit & node x coordinates from a block's left edge x
  const applyBlockPositions = (blocks: SiblingBlock[]) => {
    for (const b of blocks) {
      let cursor = b.x;
      b.units.forEach((u, ui) => {
        if (ui > 0) cursor += SIBLING_GAP;
        u.x = cursor;
        u.members.forEach((mid, mi) => {
          xOf[mid] = cursor + mi * SPOUSE_GAP;
        });
        cursor += u.width;
      });
    }
  };

  // Helper: pack ordered blocks tightly around desired centers with zero overlap
  // Uses Pool Adjacent Violators (isotonic regression) — mathematically optimal L2 centering!
  const packBlocksOptimal = (blocks: SiblingBlock[], desiredCenter: (b: SiblingBlock) => number) => {
    if (blocks.length === 0) return;
    // Transform block i's left edge into shifted coordinates so constraints become z_0 <= z_1 <= ...
    // Constraint: x_{i+1} >= x_i + width_i + FAMILY_GAP
    const offsets: number[] = [0];
    for (let i = 1; i < blocks.length; i++) {
      offsets[i] = offsets[i - 1] + blocks[i - 1].width + FAMILY_GAP;
    }

    // Target left edge for block i is desiredCenter(b) - b.width / 2
    // In shifted space, target z_i = targetLeft_i - offsets[i]
    interface Pool {
      start: number;
      end: number;
      sum: number;
      weight: number;
    }
    const pools: Pool[] = [];
    for (let i = 0; i < blocks.length; i++) {
      const targetLeft = desiredCenter(blocks[i]) - blocks[i].width / 2;
      const z = targetLeft - offsets[i];
      // Weight larger multi-unit blocks slightly more so small blocks adapt cleanly
      const w = Math.max(1, blocks[i].units.length);
      pools.push({ start: i, end: i, sum: z * w, weight: w });
      while (pools.length >= 2) {
        const last = pools[pools.length - 1];
        const prev = pools[pools.length - 2];
        if (prev.sum / prev.weight > last.sum / last.weight) {
          prev.end = last.end;
          prev.sum += last.sum;
          prev.weight += last.weight;
          pools.pop();
        } else {
          break;
        }
      }
    }

    for (const pool of pools) {
      const val = pool.sum / pool.weight;
      for (let i = pool.start; i <= pool.end; i++) {
        blocks[i].x = val + offsets[i];
      }
    }
    applyBlockPositions(blocks);
  };

  // Helper: ideal center of a block from its parents above
  const parentCenterOfBlock = (b: SiblingBlock): number | null => {
    const xs: number[] = [];
    b.units.forEach(u => {
      u.members.forEach(mid => {
        const px = parentXOf(mid);
        if (px !== null) xs.push(px);
      });
    });
    if (xs.length === 0) return null;
    return xs.reduce((a, c) => a + c, 0) / xs.length;
  };

  // Helper: ideal center of a block from its children below
  const childCenterOfBlock = (b: SiblingBlock): number | null => {
    const xs: number[] = [];
    b.units.forEach(u => {
      u.members.forEach(mid => {
        (childrenOf[mid] || []).forEach(cid => {
          xs.push(xOf[cid]);
        });
      });
    });
    if (xs.length === 0) return null;
    const minC = Math.min(...xs);
    const maxC = Math.max(...xs);
    return (minC + maxC) / 2;
  };

  // ---------------------------------------------------------------------------
  // Phase 3: Topological Top-Down Block Ordering (minimizes crossings)
  // ---------------------------------------------------------------------------
  // Gen 1 ordered by dynasty hint
  const firstGen = gens[0];
  blocksByGen[firstGen].sort((a, b) => a.hint - b.hint);
  packBlocksOptimal(blocksByGen[firstGen], b => b.hint);

  for (let gi = 1; gi < gens.length; gi++) {
    const g = gens[gi];
    const gBlocks = blocksByGen[g];

    // Sort blocks in gen g by their parent barycenter (keeping sibling blocks 100% atomic!)
    gBlocks.sort((a, b) => {
      const pa = parentCenterOfBlock(a);
      const pb = parentCenterOfBlock(b);
      if (pa !== null && pb !== null && Math.abs(pa - pb) > 0.05) {
        return pa - pb;
      }
      if (pa !== null && pb === null) return pa - b.hint;
      if (pa === null && pb !== null) return a.hint - pb;
      return a.hint - b.hint;
    });

    packBlocksOptimal(gBlocks, b => parentCenterOfBlock(b) ?? b.hint);
  }

  // ---------------------------------------------------------------------------
  // Phase 4: Iterative Bottom-Up & Top-Down Centering (Isotonic Relaxation)
  // Pulls parents neatly over the midpoint of their children and children
  // cleanly beneath their parents — while ALWAYS maintaining exact non-overlap.
  // ---------------------------------------------------------------------------
  for (let iter = 0; iter < 4; iter++) {
    // Bottom-up pass: center parents over their children
    for (let gi = gens.length - 2; gi >= 0; gi--) {
      const g = gens[gi];
      const gBlocks = blocksByGen[g];
      packBlocksOptimal(gBlocks, b => {
        const cc = childCenterOfBlock(b);
        const pc = parentCenterOfBlock(b);
        if (cc !== null && pc !== null) return cc * 0.65 + pc * 0.35;
        if (cc !== null) return cc;
        if (pc !== null) return pc;
        return b.x + b.width / 2;
      });
    }

    // Top-down pass: align children smoothly under their parents
    for (let gi = 1; gi < gens.length; gi++) {
      const g = gens[gi];
      const gBlocks = blocksByGen[g];
      packBlocksOptimal(gBlocks, b => {
        const pc = parentCenterOfBlock(b);
        const cc = childCenterOfBlock(b);
        if (pc !== null && cc !== null) return pc * 0.6 + cc * 0.4;
        if (pc !== null) return pc;
        if (cc !== null) return cc;
        return b.x + b.width / 2;
      });
    }
  }

  // Normalize so the leftmost card starts cleanly at col = 1.2
  const minX = Math.min(...Object.values(xOf));
  const shift = 1.2 - minX;
  const colById: Record<string, number> = {};
  for (const n of rawNodes) {
    colById[n.id] = Math.round((xOf[n.id] + shift) * 100) / 100;
  }

  return { colById };
}
