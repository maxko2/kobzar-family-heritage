import React from 'react';
import type { Lang, PositionedNode } from '../types/tree';
import { LEDGER_1942_ROWS, LEDGER_1942_TITLES } from '../data/history';

interface Ledger1942ViewProps {
  lang: Lang;
  nodeMap: Record<string, PositionedNode>;
  onSelectPerson: (id: string) => void;
}

export const Ledger1942View: React.FC<Ledger1942ViewProps> = ({ lang, nodeMap, onSelectPerson }) => {
  const [title, cols] = LEDGER_1942_TITLES[lang];

  return (
    <div className="page-wrap">
      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>{title}</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                {cols.map((c, idx) => (
                  <th key={idx}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LEDGER_1942_ROWS.map(r => {
                const personName = nodeMap[r.nodeId]?.t[lang].name || r.nodeId;
                return (
                  <tr key={r.row} className={r.highlight ? 'hi-row' : undefined}>
                    <td>{r.row}</td>
                    <td>{r.original}</td>
                    <td>
                      <strong
                        style={{ cursor: 'pointer', color: 'var(--accent)' }}
                        onClick={() => onSelectPerson(r.nodeId)}
                      >
                        {personName}
                      </strong>
                    </td>
                    <td>{r.relation}</td>
                    <td>
                      <strong>{r.birth}</strong>
                    </td>
                    <td>{r.preWar}</td>
                    <td>{r.evac}</td>
                    <td>
                      <a
                        href={`https://collections.yadvashem.org/en/names/${r.yvId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {r.yvId}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
