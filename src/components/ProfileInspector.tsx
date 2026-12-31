import React from 'react';
import type { Lang, PositionedNode } from '../types/tree';
import type { FamilyGraph } from '../utils/graph';

interface ProfileInspectorProps {
  person: PositionedNode | null;
  graph: FamilyGraph;
  lang: Lang;
  labels: {
    spouse: string;
    formerSpouse: string;
    parents: string;
    kids: string;
    sibs: string;
    years: string;
    place: string;
    bio: string;
    photo: string;
    source: string;
    viewRec: string;
  };
  fbLabels: {
    cardBtn: string;
    editShort: string;
  };
  onClose: () => void;
  onSelectPerson: (id: string, recenter?: boolean) => void;
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenFeedback: (nodeId: string, fieldKey: string) => void;
}

export const ProfileInspector: React.FC<ProfileInspectorProps> = ({
  person,
  graph,
  lang,
  labels,
  fbLabels,
  onClose,
  onSelectPerson,
  onOpenLightbox,
  onOpenFeedback
}) => {
  if (!person) return null;
  const tr = person.t[lang];

  const mapNodes = (ids: string[] | undefined) =>
    (ids || []).map(id => graph.nodeMap[id]).filter(Boolean);

  const parents = mapNodes(graph.parentsOf[person.id]);
  const spouses = mapNodes(graph.spouseOf[person.id]);
  const former = mapNodes(graph.formerSpouseOf[person.id]);
  const kids = mapNodes(graph.childrenOf[person.id]);
  const sibs: PositionedNode[] = [];
  parents.forEach(pr => {
    (graph.childrenOf[pr.id] || []).forEach(cid => {
      if (cid !== person.id && graph.nodeMap[cid] && !sibs.some(s => s.id === cid)) {
        sibs.push(graph.nodeMap[cid]);
      }
    });
  });

  const editBtn = (field: string) => (
    <button
      type="button"
      className="field-edit-btn"
      onClick={() => onOpenFeedback(person.id, field)}
      title={fbLabels.editShort}
    >
      {fbLabels.editShort}
    </button>
  );

  const renderRelSection = (heading: string, arr: PositionedNode[]) => {
    if (!arr.length) return null;
    return (
      <div className="insp-sec">
        <div className="insp-sec-head">
          <h4>{heading}</h4>
          {editBtn('relations')}
        </div>
        <div className="rel-chips">
          {arr.map(x => (
            <span key={x.id} className="rel-chip" onClick={() => onSelectPerson(x.id, true)}>
              👤 {x.t[lang].name}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <aside className="inspector">
      <div className="insp-hero">
        <button type="button" className="btn insp-close" onClick={onClose}>
          ✕
        </button>
        <img
          className="insp-photo"
          src={person.resolvedPhoto}
          alt={tr.name}
          onClick={() => onOpenLightbox(person.resolvedPhoto, `${tr.name} — ${tr.src}`)}
          onError={e => {
            const img = e.currentTarget;
            if (img.src !== person.fallbackAvatar) img.src = person.fallbackAvatar;
          }}
        />
        <div className="insp-name">{tr.name}</div>
        <div className="insp-orig">{person.orig}</div>
        <div className="insp-role">{tr.role}</div>
      </div>

      <div className="insp-sec">
        <div className="insp-row">
          <div>
            <strong>{labels.years}</strong> {tr.years}
          </div>
          {editBtn('years')}
        </div>
        <div className="insp-row">
          <div>
            <strong>{labels.place}</strong> {tr.flag}
          </div>
          {editBtn('flag')}
        </div>
      </div>

      <div className="insp-sec">
        <div className="insp-sec-head">
          <h4>{labels.bio}</h4>
          {editBtn('bio')}
        </div>
        <p style={{ margin: 0 }}>{tr.bio}</p>
      </div>

      {person.hasWebPhoto && (
        <div className="insp-sec">
          <div className="insp-sec-head">
            <h4>{labels.photo}</h4>
            {editBtn('photo')}
          </div>
          <img
            className="doc-thumb"
            src={person.resolvedPhoto}
            alt={tr.name}
            loading="lazy"
            onClick={() => onOpenLightbox(person.resolvedPhoto, tr.name)}
          />
        </div>
      )}

      {renderRelSection(labels.spouse, spouses)}
      {renderRelSection(labels.formerSpouse, former)}
      {renderRelSection(labels.parents, parents)}
      {renderRelSection(`${labels.kids} (${kids.length})`, kids)}
      {renderRelSection(`${labels.sibs} (${sibs.length})`, sibs)}

      <div
        className="insp-sec"
        style={{
          background: 'var(--surface-2)',
          padding: 10,
          borderRadius: 10,
          border: '1px solid var(--border)',
          fontSize: 12
        }}
      >
        <div className="insp-row" style={{ marginBottom: 0 }}>
          <div>
            <strong>{labels.source}</strong> {tr.src}
          </div>
          {editBtn('photo')}
        </div>
        {person.link && (
          <div style={{ marginTop: 5 }}>
            <a href={person.link} target="_blank" rel="noopener noreferrer">
              {labels.viewRec}
            </a>
          </div>
        )}
        {person.links && person.links.length > 0 && (
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {person.links.map(l => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
                🔗 {l[lang] || l.en || labels.viewRec} ↗
              </a>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        className="btn btn-suggest-card"
        onClick={() => onOpenFeedback(person.id, 'name')}
      >
        {fbLabels.cardBtn}
      </button>
    </aside>
  );
};
