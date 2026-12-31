import React from 'react';
import type { Lang, PositionedNode } from '../types/tree';

interface DirectoryViewProps {
  nodes: PositionedNode[];
  lang: Lang;
  gensLabels: Record<string, string>;
  onSelectPerson: (id: string) => void;
}

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  nodes,
  lang,
  gensLabels,
  onSelectPerson
}) => {
  const generations = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="page-wrap">
      {generations.map(g => {
        const arr = nodes.filter(n => n.gen === g);
        return (
          <div className="card-box" key={g}>
            <h3 style={{ marginTop: 0 }}>
              {gensLabels[String(g)]} ({arr.length})
            </h3>
            <div className="list-grid">
              {arr.map(n => {
                const tr = n.t[lang];
                return (
                  <div className="list-item" key={n.id} onClick={() => onSelectPerson(n.id)}>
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
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                        {tr.name} {n.isNew ? '✨' : ''}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{tr.role}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--accent)' }}>
                        {tr.years} · {tr.flag}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
