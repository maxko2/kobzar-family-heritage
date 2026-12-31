import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { BranchId, Lang, SingleLink, UnionLink } from '../types/tree';
import {
  CARD_H,
  CARD_W,
  PAD_Y,
  ROW_STEP,
  type FamilyGraph
} from '../utils/graph';

export interface TreeCanvasHandle {
  fitFullTree: (smooth?: boolean) => void;
  centerOnPerson: (id: string, targetScale?: number) => void;
  zoomBy: (factor: number) => void;
}

interface TreeCanvasProps {
  graph: FamilyGraph;
  unions: UnionLink[];
  singleLinks: SingleLink[];
  lang: Lang;
  dir: 'rtl' | 'ltr';
  gensLabels: Record<string, string>;
  legend: [BranchId, string][];
  newBadge: string;
  centerMeLabel: string;
  layersBtnLabel: string;
  layersTitle: string;
  showAllBtnLabel: string;
  clearHiLabel: string;
  selectedId: string | null;
  bloodlineSet: Set<string> | null;
  hiddenSet: Set<string>;
  collapsedNodes: Set<string>;
  hiddenBranches: Set<BranchId>;
  inspectorOpen: boolean;
  onSelectPerson: (id: string, recenter?: boolean) => void;
  onClearHighlight: () => void;
  onToggleCollapse: (id: string) => void;
  onToggleBranch: (b: BranchId) => void;
  onShowAllBranches: () => void;
}

const MIN_SCALE = 0.2;
const MAX_SCALE = 3.0;
const BRANCH_COLORS: Record<BranchId, string> = {
  kobzar: 'var(--c-kobzar)',
  lithuania: 'var(--c-lithuania)',
  malamud: 'var(--c-malamud)',
  shub: 'var(--c-shub)',
  levin: 'var(--c-levin)'
};

export const TreeCanvas = React.forwardRef<TreeCanvasHandle, TreeCanvasProps>(
  (
    {
      graph,
      unions,
      singleLinks,
      lang,
      dir,
      gensLabels,
      legend,
      newBadge,
      centerMeLabel,
      layersBtnLabel,
      layersTitle,
      showAllBtnLabel,
      clearHiLabel,
      selectedId,
      bloodlineSet,
      hiddenSet,
      collapsedNodes,
      hiddenBranches,
      inspectorOpen,
      onSelectPerson,
      onClearHighlight,
      onToggleCollapse,
      onToggleBranch,
      onShowAllBranches
    },
    ref
  ) => {
    const viewportRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);

    const [layersOpen, setLayersOpen] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [committedScale, setCommittedScale] = useState(1);

    const panRef = useRef({ x: 0, y: 0, scale: 0.78 });
    const committedRef = useRef(1);
    const dragRef = useRef({
      isDragging: false,
      startX: 0,
      startY: 0,
      movedDist: 0,
      pinchStartDist: 0,
      pinchStartScale: 1,
      pinchMidX: 0,
      pinchMidY: 0
    });
    const timersRef = useRef<{ trans: number | null; crisp: number | null }>({ trans: null, crisp: null });

    const renderTransform = useCallback((smooth: boolean) => {
      const stage = stageRef.current;
      if (!stage) return;
      const dpr = window.devicePixelRatio || 1;
      const tx = smooth ? panRef.current.x : Math.round(panRef.current.x * dpr) / dpr;
      const ty = smooth ? panRef.current.y : Math.round(panRef.current.y * dpr) / dpr;
      const rel = panRef.current.scale / committedRef.current;
      stage.style.transition = smooth ? 'transform 0.36s cubic-bezier(0.22,1,0.36,1)' : 'none';
      stage.style.transform =
        Math.abs(rel - 1) < 0.0005
          ? `translate(${tx}px, ${ty}px)`
          : `translate(${tx}px, ${ty}px) scale(${rel})`;
    }, []);

    const commitCrispScale = useCallback(() => {
      if (timersRef.current.crisp) window.clearTimeout(timersRef.current.crisp);
      if (dragRef.current.isDragging || dragRef.current.pinchStartDist > 0) return;
      const target = Math.max(1, Math.min(MAX_SCALE, panRef.current.scale));
      if (stageRef.current) stageRef.current.style.transition = 'none';
      if (Math.abs(target - committedRef.current) > 0.001) {
        committedRef.current = target;
        setCommittedScale(target);
      }
      renderTransform(false);
    }, [renderTransform]);

    const applyTransform = useCallback(
      (smooth: boolean) => {
        if (timersRef.current.trans) window.clearTimeout(timersRef.current.trans);
        if (timersRef.current.crisp) window.clearTimeout(timersRef.current.crisp);
        renderTransform(smooth);
        if (smooth) {
          timersRef.current.trans = window.setTimeout(() => {
            if (stageRef.current) stageRef.current.style.transition = 'none';
            commitCrispScale();
          }, 380);
        } else if (!dragRef.current.isDragging && dragRef.current.pinchStartDist === 0) {
          timersRef.current.crisp = window.setTimeout(commitCrispScale, 110);
        }
      },
      [renderTransform, commitCrispScale]
    );

    useEffect(() => {
      renderTransform(false);
    }, [committedScale, renderTransform]);

    const zoomAtPoint = useCallback(
      (factor: number, mx: number, my: number, smooth: boolean) => {
        const prev = panRef.current.scale;
        const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev * factor));
        const ratio = next / prev;
        panRef.current.x = mx - (mx - panRef.current.x) * ratio;
        panRef.current.y = my - (my - panRef.current.y) * ratio;
        panRef.current.scale = next;
        applyTransform(smooth);
      },
      [applyTransform]
    );

    const zoomBy = useCallback(
      (factor: number) => {
        const rect = viewportRef.current?.getBoundingClientRect();
        if (!rect) return;
        zoomAtPoint(factor, rect.width / 2, rect.height / 2, true);
      },
      [zoomAtPoint]
    );

    const fitFullTree = useCallback(
      (smooth = true) => {
        const rect = viewportRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const vis = graph.nodes.filter(n => !hiddenSet.has(n.id));
        if (!vis.length) return;
        const minX = hiddenSet.size ? Math.min(...vis.map(n => n.x)) - 40 : 0;
        const maxX = Math.max(...vis.map(n => n.x)) + CARD_W + 60;
        const minY = hiddenSet.size ? Math.min(...vis.map(n => n.y)) - 45 : 0;
        const maxY = Math.max(...vis.map(n => n.y)) + CARD_H + 60;
        const boxW = maxX - minX;
        const boxH = maxY - minY;
        const s = Math.min(0.95, Math.max(MIN_SCALE, Math.min((rect.width - 24) / boxW, (rect.height - 24) / boxH)));
        panRef.current.scale = s;
        panRef.current.x = (rect.width - boxW * s) / 2 - minX * s;
        panRef.current.y = Math.max(12, (rect.height - boxH * s) / 2) - minY * s;
        applyTransform(smooth);
      },
      [graph.nodes, hiddenSet, applyTransform]
    );

    const centerOnPerson = useCallback(
      (id: string, targetScale?: number) => {
        const n = graph.nodeMap[id];
        const rect = viewportRef.current?.getBoundingClientRect();
        if (!n || !rect) return;
        const s = targetScale || (window.innerWidth < 820 ? 0.76 : 0.92);
        const cx = n.x + CARD_W / 2;
        const cy = n.y + CARD_H / 2;
        const viewH = window.innerWidth < 820 && inspectorOpen ? rect.height * 0.28 : rect.height * 0.5;
        panRef.current.scale = s;
        panRef.current.x = rect.width / 2 - cx * s;
        panRef.current.y = viewH - cy * s;
        applyTransform(true);
      },
      [graph.nodeMap, inspectorOpen, applyTransform]
    );

    useImperativeHandle(ref, () => ({ fitFullTree, centerOnPerson, zoomBy }), [
      fitFullTree,
      centerOnPerson,
      zoomBy
    ]);

    useEffect(() => {
      const t = window.setTimeout(() => fitFullTree(false), 70);
      return () => window.clearTimeout(t);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      const vp = viewportRef.current;
      if (!vp) return;
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = vp.getBoundingClientRect();
        zoomAtPoint(e.deltaY < 0 ? 1.13 : 0.88, e.clientX - rect.left, e.clientY - rect.top, false);
      };
      const onTouchMove = (e: TouchEvent) => {
        const d = dragRef.current;
        if (e.touches.length === 1 && d.isDragging) {
          e.preventDefault();
          const nx = e.touches[0].clientX - d.startX;
          const ny = e.touches[0].clientY - d.startY;
          d.movedDist += Math.hypot(nx - panRef.current.x, ny - panRef.current.y);
          panRef.current.x = nx;
          panRef.current.y = ny;
          applyTransform(false);
        } else if (e.touches.length === 2 && d.pinchStartDist > 0) {
          e.preventDefault();
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, d.pinchStartScale * (dist / d.pinchStartDist)));
          zoomAtPoint(next / panRef.current.scale, d.pinchMidX, d.pinchMidY, false);
        }
      };
      vp.addEventListener('wheel', onWheel, { passive: false });
      vp.addEventListener('touchmove', onTouchMove, { passive: false });
      return () => {
        vp.removeEventListener('wheel', onWheel);
        vp.removeEventListener('touchmove', onTouchMove);
      };
    }, [zoomAtPoint, applyTransform]);

    useEffect(() => {
      const onMouseMove = (e: MouseEvent) => {
        const d = dragRef.current;
        if (!d.isDragging) return;
        const nx = e.clientX - d.startX;
        const ny = e.clientY - d.startY;
        d.movedDist += Math.hypot(nx - panRef.current.x, ny - panRef.current.y);
        panRef.current.x = nx;
        panRef.current.y = ny;
        applyTransform(false);
      };
      const onMouseUp = () => {
        if (!dragRef.current.isDragging) return;
        dragRef.current.isDragging = false;
        setDragging(false);
        commitCrispScale();
      };
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
    }, [applyTransform, commitCrispScale]);

    const pathsAndRings = useMemo(() => {
      const paths: { key: string; d: string; ids: string[]; isSpouse: boolean; isDivorced: boolean }[] = [];
      const rings: { key: string; x: number; y: number; divorced: boolean }[] = [];

      // Collect all horizontal parent->child bus segments per source generation band
      // so Greedy Interval Coloring assigns each overlapping family its own dedicated Y lane!
      interface BusJob {
        bandGen: number;
        baseY: number;
        stemStartX: number;
        stemStartY: number;
        minX: number;
        maxX: number;
        keyPrefix: string;
        parentIds: string[];
        kids: { cid: string; cx: number; cy: number }[];
      }
      const busJobs: BusJob[] = [];

      unions.forEach(un => {
        const a = graph.nodeMap[un.p1];
        const b = graph.nodeMap[un.p2];
        if (!a || !b || hiddenSet.has(un.p1) || hiddenSet.has(un.p2)) return;
        const left = a.x < b.x ? a : b;
        const right = a.x < b.x ? b : a;
        const yMid = left.y + CARD_H / 2;
        const x1 = left.x + CARD_W;
        const x2 = right.x;
        const uMidX = (x1 + x2) / 2;

        paths.push({
          key: `u-${un.id}`,
          d: `M ${x1} ${yMid} L ${x2} ${yMid}`,
          ids: [un.p1, un.p2],
          isSpouse: true,
          isDivorced: !!un.divorced
        });
        rings.push({ key: `r-${un.id}`, x: uMidX, y: yMid, divorced: !!un.divorced });

        const visKids = un.children
          .filter(cid => !hiddenSet.has(cid) && graph.nodeMap[cid])
          .map(cid => {
            const c = graph.nodeMap[cid];
            return { cid, cx: c.x + CARD_W / 2, cy: c.y };
          });
        if (visKids.length) {
          const allX = [uMidX, ...visKids.map(k => k.cx)];
          busJobs.push({
            bandGen: left.gen,
            baseY: left.y + CARD_H,
            stemStartX: uMidX,
            stemStartY: yMid + 13,
            minX: Math.min(...allX),
            maxX: Math.max(...allX),
            keyPrefix: `u-${un.id}`,
            parentIds: [un.p1, un.p2],
            kids: visKids
          });
        }
      });

      singleLinks.forEach((sl, idx) => {
        const p = graph.nodeMap[sl.parent];
        if (!p || hiddenSet.has(sl.parent)) return;
        const px = p.x + CARD_W / 2;
        const py = p.y + CARD_H;
        const visKids = sl.children
          .filter(cid => !hiddenSet.has(cid) && graph.nodeMap[cid])
          .map(cid => {
            const c = graph.nodeMap[cid];
            return { cid, cx: c.x + CARD_W / 2, cy: c.y };
          });
        if (visKids.length) {
          const allX = [px, ...visKids.map(k => k.cx)];
          busJobs.push({
            bandGen: p.gen,
            baseY: py,
            stemStartX: px,
            stemStartY: py,
            minX: Math.min(...allX),
            maxX: Math.max(...allX),
            keyPrefix: `sl-${idx}-${sl.parent}`,
            parentIds: [sl.parent],
            kids: visKids
          });
        }
      });

      // Helper for crisp rounded orthogonal elbow from (x1, busY) -> (x2, busY) -> (x2, y2)
      const makeBusChildPath = (startX: number, busY: number, endX: number, endY: number) => {
        const dx = endX - startX;
        const dy = endY - busY;
        const r = Math.min(8, Math.abs(dx) / 2, Math.abs(dy) / 2);
        if (r < 1.5) {
          return `M ${startX} ${busY} L ${endX} ${busY} L ${endX} ${endY}`;
        }
        const sx = dx > 0 ? 1 : -1;
        return `M ${startX} ${busY} L ${endX - sx * r} ${busY} Q ${endX} ${busY} ${endX} ${busY + r} L ${endX} ${endY}`;
      };

      // Assign non-overlapping Y lanes per generation band via Greedy Interval Coloring
      const jobsByBand: Record<number, BusJob[]> = {};
      busJobs.forEach(j => {
        (jobsByBand[j.bandGen] = jobsByBand[j.bandGen] || []).push(j);
      });

      Object.values(jobsByBand).forEach(bandJobs => {
        // Short spans get inner lanes first; wide spans get distinct separate tracks
        bandJobs.sort((a, b) => a.maxX - a.minX - (b.maxX - b.minX) || a.minX - b.minX);
        const lanes: { minX: number; maxX: number }[][] = [];
        const assignedLane = new Map<BusJob, number>();

        for (const job of bandJobs) {
          let chosen = -1;
          for (let li = 0; li < lanes.length; li++) {
            const collides = lanes[li].some(
              iv => !(job.maxX + 16 < iv.minX || job.minX - 16 > iv.maxX)
            );
            if (!collides) {
              chosen = li;
              break;
            }
          }
          if (chosen === -1) {
            chosen = lanes.length;
            lanes.push([]);
          }
          lanes[chosen].push({ minX: job.minX, maxX: job.maxX });
          assignedLane.set(job, chosen);
        }

        const totalLanes = lanes.length;
        // Vertical whitespace between row g (bottom = baseY) and row g+1 (top = baseY + ROW_STEP - CARD_H = baseY + 98)
        // Reserve top 18px below parent card and bottom 34px above next gen's header label
        const usableH = 46;
        const step = totalLanes > 1 ? Math.min(14, usableH / (totalLanes - 1)) : 0;
        const startOffset = 20 + Math.max(0, (usableH - step * (totalLanes - 1)) / 2);

        bandJobs.forEach(job => {
          const li = assignedLane.get(job) ?? 0;
          const busY = Math.round(job.baseY + startOffset + li * step);
          paths.push({
            key: `${job.keyPrefix}-stem`,
            d: `M ${job.stemStartX} ${job.stemStartY} L ${job.stemStartX} ${busY}`,
            ids: [...job.parentIds, ...job.kids.map(k => k.cid)],
            isSpouse: false,
            isDivorced: false
          });
          job.kids.forEach(k => {
            paths.push({
              key: `${job.keyPrefix}-${k.cid}`,
              d: makeBusChildPath(job.stemStartX, busY, k.cx, k.cy),
              ids: [...job.parentIds, k.cid],
              isSpouse: false,
              isDivorced: false
            });
          });
        });
      });

      return { paths, rings };
    }, [graph.nodeMap, unions, singleLinks, hiddenSet]);

    const bandAnchors = useMemo(() => {
      const anchors: number[] = [];
      for (let x = 20; x < graph.maxX - 300; x += 1400) anchors.push(x);
      return anchors;
    }, [graph.maxX]);

    const anyHidden = collapsedNodes.size > 0 || hiddenBranches.size > 0;
    const s = committedScale;

    return (
      <div
        ref={viewportRef}
        className={`view-panel active visual-viewport${dragging ? ' dragging' : ''}`}
        onMouseDown={e => {
          if (e.button !== 0) return;
          dragRef.current.isDragging = true;
          dragRef.current.movedDist = 0;
          dragRef.current.startX = e.clientX - panRef.current.x;
          dragRef.current.startY = e.clientY - panRef.current.y;
          setDragging(true);
        }}
        onTouchStart={e => {
          const d = dragRef.current;
          if (e.touches.length === 1) {
            d.isDragging = true;
            d.movedDist = 0;
            d.startX = e.touches[0].clientX - panRef.current.x;
            d.startY = e.touches[0].clientY - panRef.current.y;
          } else if (e.touches.length === 2 && viewportRef.current) {
            d.isDragging = false;
            d.pinchStartDist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            d.pinchStartScale = panRef.current.scale;
            const rect = viewportRef.current.getBoundingClientRect();
            d.pinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
            d.pinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
          }
        }}
        onTouchEnd={() => {
          dragRef.current.isDragging = false;
          dragRef.current.pinchStartDist = 0;
          commitCrispScale();
        }}
        onClick={() => {
          setLayersOpen(false);
          if (dragRef.current.movedDist < 6 && selectedId) onClearHighlight();
        }}
      >
        <div
          ref={stageRef}
          className="tree-stage"
          style={
            {
              width: graph.maxX * s,
              height: graph.maxY * s,
              '--s': String(s)
            } as React.CSSProperties
          }
        >
          <svg
            className="tree-svg"
            viewBox={`0 0 ${graph.maxX} ${graph.maxY}`}
            width={graph.maxX * s}
            height={graph.maxY * s}
          >
            {pathsAndRings.paths.map(p => {
              const isHi = bloodlineSet ? p.ids.every(x => bloodlineSet.has(x)) : false;
              const stroke = bloodlineSet
                ? isHi
                  ? 'var(--line-hi)'
                  : p.isDivorced
                  ? 'var(--muted)'
                  : p.isSpouse
                  ? 'var(--gold)'
                  : 'var(--line)'
                : p.isDivorced
                ? 'var(--muted)'
                : p.isSpouse
                ? 'var(--gold)'
                : 'var(--line)';
              const strokeWidth = bloodlineSet ? (isHi ? 3.2 : 1.8) : p.isSpouse ? 2.6 : 2.1;
              const opacity = bloodlineSet ? (isHi ? 1 : 0.18) : 1;
              return (
                <path
                  key={p.key}
                  d={p.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={p.isSpouse ? (p.isDivorced ? '4,4' : '5,3') : undefined}
                  strokeLinejoin="round"
                  style={{ opacity }}
                />
              );
            })}
          </svg>

          {[1, 2, 3, 4, 5, 6, 7].map(g => {
            const bandY = PAD_Y + (g - 1) * ROW_STEP - 38;
            const lblY = PAD_Y + (g - 1) * ROW_STEP - 30;
            return (
              <React.Fragment key={`band-${g}`}>
                <div className={`gen-band-bg${g % 2 === 0 ? ' alt' : ''}`} style={{ top: bandY * s }} />
                {bandAnchors.map(lx => (
                  <div
                    key={`bl-${g}-${lx}`}
                    className="gen-band-label"
                    style={{ top: lblY * s, left: lx * s, direction: dir }}
                  >
                    {gensLabels[String(g)]}
                  </div>
                ))}
              </React.Fragment>
            );
          })}

          {pathsAndRings.rings.map(r => (
            <div
              key={r.key}
              className={`union-ring${r.divorced ? ' divorced' : ''}`}
              style={{ left: r.x * s, top: r.y * s }}
            >
              {r.divorced ? '💔' : '💍'}
            </div>
          ))}

          {graph.nodes.map(n => {
            if (hiddenSet.has(n.id)) return null;
            const tr = n.t[lang];
            const isSelected = selectedId === n.id;
            const isHi = Boolean(bloodlineSet && !isSelected && bloodlineSet.has(n.id));
            const isDim = Boolean(bloodlineSet && !bloodlineSet.has(n.id));
            const descCount = graph.descendantCount[n.id] || 0;
            const isCol = collapsedNodes.has(n.id);

            return (
              <React.Fragment key={n.id}>
                <div
                  className={`node-card b-${n.branch}${isSelected ? ' selected' : ''}${
                    isHi ? ' highlighted' : ''
                  }${isDim ? ' dimmed' : ''}`}
                  style={{ left: n.x * s, top: n.y * s, direction: dir }}
                  onClick={e => {
                    e.stopPropagation();
                    onSelectPerson(n.id, false);
                  }}
                >
                  <div className="nc-top">
                    <img
                      className="nc-avatar"
                      src={n.resolvedPhoto}
                      alt={tr.name}
                      loading="lazy"
                      decoding="async"
                      onError={e => {
                        const img = e.currentTarget;
                        if (img.src !== n.fallbackAvatar) img.src = n.fallbackAvatar;
                      }}
                    />
                    <div className="nc-titles">
                      <div className="nc-name">{tr.name}</div>
                      <div className="nc-orig">{n.orig}</div>
                    </div>
                  </div>
                  <div className="nc-bottom">
                    <span className="nc-years">{tr.years}</span>
                    {n.isNew ? <span className="nc-badge">{newBadge}</span> : <span>{tr.flag}</span>}
                  </div>
                </div>

                {descCount > 0 && (
                  <button
                    type="button"
                    className={`collapse-pill${isCol ? ' is-collapsed' : ''}`}
                    style={{ left: (n.x + CARD_W / 2) * s, top: (n.y + CARD_H - 10) * s }}
                    title={isCol ? `+${descCount}` : '▾'}
                    onClick={e => {
                      e.stopPropagation();
                      onToggleCollapse(n.id);
                    }}
                  >
                    {isCol ? `▸ +${descCount}` : '▾'}
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="canvas-hud" onClick={e => e.stopPropagation()}>
          <button type="button" className="hud-btn" onClick={() => zoomBy(1.22)} title="Zoom In">
            +
          </button>
          <button type="button" className="hud-btn" onClick={() => zoomBy(0.82)} title="Zoom Out">
            −
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={() => fitFullTree(true)}
            title="Fit All"
            style={{ fontSize: 14 }}
          >
            ⛶
          </button>
        </div>

        <div className="hud-pill" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            className="btn"
            onClick={() => fitFullTree(true)}
            style={{ background: 'var(--surface-glass)' }}
          >
            {centerMeLabel}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setLayersOpen(v => !v)}
            style={{ background: 'var(--surface-glass)' }}
          >
            {layersBtnLabel}
          </button>
          {anyHidden && (
            <button
              type="button"
              className="btn"
              onClick={onShowAllBranches}
              style={{ background: 'var(--gold)', color: '#000', borderColor: 'transparent' }}
            >
              {showAllBtnLabel}
            </button>
          )}
          {selectedId && (
            <button
              type="button"
              className="btn"
              onClick={onClearHighlight}
              style={{ background: 'var(--surface-glass)' }}
            >
              {clearHiLabel}
            </button>
          )}
        </div>

        {layersOpen && (
          <div className="layers-panel" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--muted)' }}>
              {layersTitle}
            </div>
            {legend.map(([b, lbl]) => (
              <label className="layer-row" key={b}>
                <input
                  type="checkbox"
                  checked={!hiddenBranches.has(b)}
                  onChange={() => onToggleBranch(b)}
                />
                <i className="dot" style={{ background: BRANCH_COLORS[b] }} />
                <span>{lbl}</span>
              </label>
            ))}
            <button
              type="button"
              className="btn"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
              onClick={onShowAllBranches}
            >
              {showAllBtnLabel}
            </button>
          </div>
        )}
      </div>
    );
  }
);
