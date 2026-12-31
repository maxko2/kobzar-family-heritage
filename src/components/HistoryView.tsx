import React from 'react';
import type { Lang, PositionedNode } from '../types/tree';
import {
  ARCH_HEADS,
  ARCH_QUICK_LINKS,
  DNA_INFO,
  DYN_COLORS,
  DYN_IDS,
  TIMELINE_ITEMS
} from '../data/history';

interface HistoryViewProps {
  lang: Lang;
  nodeMap: Record<string, PositionedNode>;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ lang, nodeMap }) => {
  const [tlH, arH, arB] = ARCH_HEADS[lang];
  const dna = DNA_INFO[lang];

  return (
    <div className="page-wrap">
      <div className="gallery-grid" style={{ marginBottom: 16 }}>
        {DYN_IDS.map((id, i) => {
          const n = nodeMap[id];
          if (!n) return null;
          const d = n.t[lang];
          return (
            <div className="card-box" key={id} style={{ margin: 0, borderTop: `4px solid ${DYN_COLORS[i]}` }}>
              <h3 style={{ marginTop: 0 }}>
                {d.name} ({d.years})
              </h3>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>{d.bio}</p>
              <div style={{ fontSize: 11.5, color: 'var(--accent)' }}>{d.src}</div>
            </div>
          );
        })}
      </div>

      <div className="card-box" style={{ borderTop: '4px solid var(--accent)' }}>
        <h3 style={{ marginTop: 0 }}>{dna.title}</h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.55, marginTop: 0 }}>{dna.desc}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 12 }}>
          {dna.bars.map(([lbl, pct, col]) => (
            <div key={lbl}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                <span>{lbl}</span>
                <span style={{ color: col }}>{pct.toFixed(1)}%</span>
              </div>
              <div style={{ height: 8, background: 'var(--surface-2)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--border)' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 99 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-box">
        <h3 style={{ marginTop: 0 }}>{tlH}</h3>
        <div>
          {TIMELINE_ITEMS[lang].map(([year, heading, desc]) => (
            <div
              key={year}
              style={{ borderInlineStart: '3px solid var(--accent)', padding: '4px 14px 13px', marginInlineStart: 6 }}
            >
              <span
                style={{
                  fontFamily: 'monospace',
                  fontWeight: 800,
                  color: 'var(--accent)',
                  background: 'var(--surface-2)',
                  padding: '2px 8px',
                  borderRadius: 6
                }}
              >
                {year}
              </span>
              <div style={{ fontWeight: 800, margin: '4px 0' }}>{heading}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-box">
        <h3 style={{ marginTop: 0 }}>{arH}</h3>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{arB}</p>
        <div className="rel-chips">
          {ARCH_QUICK_LINKS.map(l => (
            <a
              key={l.url}
              className="rel-chip"
              style={{ textDecoration: 'none', color: 'var(--accent)' }}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {l[lang] || l.en} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
