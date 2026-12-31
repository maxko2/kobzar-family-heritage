import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import peopleRaw from './data/people.json';
import unionsRaw from './data/unions.json';
import singleLinksRaw from './data/singleLinks.json';
import galleryRaw from './data/gallery.json';
import i18nRaw from './data/i18n.json';
import type { BranchId, GalleryItem, Lang, PersonNode, SingleLink, UnionLink, ViewId } from './types/tree';
import { buildGraph, computeHiddenSet, getBloodlineSet } from './utils/graph';
import { TreeCanvas, type TreeCanvasHandle } from './components/TreeCanvas';
import { ProfileInspector } from './components/ProfileInspector';
import { DirectoryView } from './components/DirectoryView';
import { GalleryView } from './components/GalleryView';
import { Ledger1942View } from './components/Ledger1942View';
import { HistoryView } from './components/HistoryView';
import { FeedbackModal } from './components/FeedbackModal';
import { Lightbox } from './components/Lightbox';

const UI = i18nRaw as Record<Lang, any>;
const BRANCH_COLORS: Record<BranchId, string> = {
  kobzar: 'var(--c-kobzar)',
  lithuania: 'var(--c-lithuania)',
  malamud: 'var(--c-malamud)',
  shub: 'var(--c-shub)',
  levin: 'var(--c-levin)'
};

function getInitialLang(): Lang {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  if (urlLang === 'he' || urlLang === 'ru' || urlLang === 'en') return urlLang;
  try {
    const saved = localStorage.getItem('tree_lang');
    if (saved === 'he' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'he';
}

export const App: React.FC = () => {
  const [lang, setLangState] = useState<Lang>(getInitialLang);
  const [lightTheme, setLightTheme] = useState(false);
  const [view, setView] = useState<ViewId>('visual');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(() => new Set());
  const [hiddenBranches, setHiddenBranches] = useState<Set<BranchId>>(() => new Set());
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);
  const [feedback, setFeedback] = useState<{ open: boolean; nodeId: string | null; field: string }>({
    open: false,
    nodeId: null,
    field: 'general'
  });
  const [toast, setToast] = useState('');

  const canvasRef = useRef<TreeCanvasHandle>(null);
  const toastTimer = useRef<number | null>(null);

  const unions = unionsRaw as UnionLink[];
  const singleLinks = singleLinksRaw as SingleLink[];
  const gallery = galleryRaw as GalleryItem[];

  const graph = useMemo(
    () => buildGraph(peopleRaw as PersonNode[], unions, singleLinks),
    [unions, singleLinks]
  );

  const hiddenSet = useMemo(
    () => computeHiddenSet(graph, collapsedNodes, hiddenBranches),
    [graph, collapsedNodes, hiddenBranches]
  );

  const bloodlineSet = useMemo(
    () => (selectedId ? getBloodlineSet(graph, selectedId) : null),
    [graph, selectedId]
  );

  const u = UI[lang];
  const nodeCount = graph.nodes.length;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('tree_lang', next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = u.dir;
  }, [lang, u.dir]);

  useEffect(() => {
    document.body.classList.toggle('light', lightTheme);
  }, [lightTheme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFeedback(f => ({ ...f, open: false }));
        setLightbox(null);
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showAllBranches = useCallback(() => {
    setCollapsedNodes(new Set());
    setHiddenBranches(new Set());
  }, []);

  const selectPerson = useCallback(
    (id: string, recenter = false) => {
      if (!graph.nodeMap[id]) return;
      if (hiddenSet.has(id)) showAllBranches();
      setView('visual');
      setSelectedId(id);
      if (recenter) {
        window.setTimeout(() => canvasRef.current?.centerOnPerson(id), 20);
      }
    },
    [graph.nodeMap, hiddenSet, showAllBranches]
  );

  const clearHighlight = useCallback(() => setSelectedId(null), []);

  const toggleCollapse = useCallback(
    (id: string) => {
      setCollapsedNodes(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        const nextHidden = computeHiddenSet(graph, next, hiddenBranches);
        if (selectedId && nextHidden.has(selectedId)) setSelectedId(null);
        return next;
      });
    },
    [graph, hiddenBranches, selectedId]
  );

  const toggleBranch = useCallback(
    (b: BranchId) => {
      setHiddenBranches(prev => {
        const next = new Set(prev);
        if (next.has(b)) next.delete(b);
        else next.add(b);
        const nextHidden = computeHiddenSet(graph, collapsedNodes, next);
        if (selectedId && nextHidden.has(selectedId)) setSelectedId(null);
        return next;
      });
    },
    [graph, collapsedNodes, selectedId]
  );

  const focusBranch = useCallback(
    (b: BranchId) => {
      setHiddenBranches(prev => {
        if (!prev.has(b)) return prev;
        const next = new Set(prev);
        next.delete(b);
        return next;
      });
      const focusMap: Record<BranchId, string> = {
        kobzar: 'alexander_kobzar',
        lithuania: 'lena_kobzar',
        malamud: 'valentin_malamud',
        shub: 'israel_shub',
        levin: 'bronya_shub'
      };
      selectPerson(focusMap[b] || 'alexander_kobzar', true);
    },
    [selectPerson]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return graph.nodes.filter(n =>
      [n.orig, n.t.he.name, n.t.ru.name, n.t.en.name, n.t[lang].years, n.t[lang].flag]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [graph.nodes, lang, searchQuery]);

  const handleShare = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    const shareData = {
      title: u.title,
      text: u.subtitle.replace('{N}', String(nodeCount)),
      url: url.toString()
    };
    if (navigator.share && window.location.protocol.startsWith('http')) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback below
      }
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(u.copied);
    } catch {
      // ignore clipboard errors
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(`${shareData.title} — ${url.toString()}`), '_blank');
  };

  const handleSwitchView = (next: ViewId) => {
    setView(next);
    if (next !== 'visual') setSelectedId(null);
  };

  const selectedPerson = selectedId && view === 'visual' ? graph.nodeMap[selectedId] || null : null;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo">🌳</div>
          <div className="brand-titles">
            <h1>{u.title}</h1>
            <p>{u.subtitle.replace('{N}', String(nodeCount))}</p>
          </div>
        </div>

        <div className="top-controls">
          <div className="lang-switch" role="group" aria-label="Language">
            {(['he', 'ru', 'en'] as Lang[]).map(l => (
              <button
                key={l}
                type="button"
                className={`lang-btn${lang === l ? ' active' : ''}`}
                onClick={() => setLang(l)}
              >
                {l === 'he' ? 'עב' : l === 'ru' ? 'РУ' : 'EN'}
              </button>
            ))}
          </div>

          <div className="search-wrap">
            <input
              className="search-input"
              type="text"
              placeholder={u.searchPh}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery.trim().length > 0 && (
              <div className="search-results">
                {searchMatches.length > 0 ? (
                  searchMatches.map(m => (
                    <div
                      key={m.id}
                      className="sr-item"
                      onClick={() => {
                        setSearchQuery('');
                        selectPerson(m.id, true);
                      }}
                    >
                      <strong>{m.t[lang].name}</strong>
                      <span style={{ color: 'var(--muted)', fontSize: 11 }}>{m.t[lang].years}</span>
                    </div>
                  ))
                ) : (
                  <div className="sr-item">{u.noResults}</div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => setFeedback({ open: true, nodeId: null, field: 'general' })}
            title="Suggest edit"
          >
            ✏️ <span className="hide-sm">{u.suggestBtn}</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleShare}>
            📲 <span className="hide-sm">{u.share}</span>
          </button>
          <button type="button" className="btn" onClick={() => setLightTheme(v => !v)} title="Theme">
            🌓
          </button>
        </div>
      </header>

      <div className="subbar">
        <div className="nav-tabs">
          {(
            [
              ['visual', u.tabs.visual],
              ['list', u.tabs.list.replace('{N}', String(nodeCount))],
              ['gallery', u.tabs.gallery],
              ['doc1942', u.tabs.doc1942],
              ['history', u.tabs.history]
            ] as [ViewId, string][]
          ).map(([vId, label]) => (
            <button
              key={vId}
              type="button"
              className={`tab-btn${view === vId ? ' active' : ''}`}
              onClick={() => handleSwitchView(vId)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="legend">
          {(u.legend as [BranchId, string][]).map(([b, lbl]) => (
            <span key={b} className="leg-item" onClick={() => focusBranch(b)}>
              <i className="dot" style={{ background: BRANCH_COLORS[b] }} />
              {lbl}
            </span>
          ))}
        </div>
      </div>

      <div className="workspace">
        <div style={{ display: view === 'visual' ? 'block' : 'none', width: '100%', height: '100%' }}>
          <TreeCanvas
            ref={canvasRef}
            graph={graph}
            unions={unions}
            singleLinks={singleLinks}
            lang={lang}
            dir={u.dir}
            gensLabels={u.gens}
            legend={u.legend}
            newBadge={u.newBadge}
            centerMeLabel={u.centerMe}
            layersBtnLabel={u.layersBtn}
            layersTitle={u.layersTitle}
            showAllBtnLabel={u.showAllBtn}
            clearHiLabel={u.clearHi}
            selectedId={selectedId}
            bloodlineSet={bloodlineSet}
            hiddenSet={hiddenSet}
            collapsedNodes={collapsedNodes}
            hiddenBranches={hiddenBranches}
            inspectorOpen={Boolean(selectedPerson)}
            onSelectPerson={selectPerson}
            onClearHighlight={clearHighlight}
            onToggleCollapse={toggleCollapse}
            onToggleBranch={toggleBranch}
            onShowAllBranches={showAllBranches}
          />
        </div>

        {view === 'list' && (
          <div className="view-panel active">
            <DirectoryView
              nodes={graph.nodes}
              lang={lang}
              gensLabels={u.gens}
              onSelectPerson={id => selectPerson(id, true)}
            />
          </div>
        )}

        {view === 'gallery' && (
          <div className="view-panel active">
            <GalleryView
              items={gallery}
              lang={lang}
              title={u.galTitle}
              description={u.galDesc}
              onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
            />
          </div>
        )}

        {view === 'doc1942' && (
          <div className="view-panel active">
            <Ledger1942View
              lang={lang}
              nodeMap={graph.nodeMap}
              onSelectPerson={id => selectPerson(id, true)}
            />
          </div>
        )}

        {view === 'history' && (
          <div className="view-panel active">
            <HistoryView lang={lang} nodeMap={graph.nodeMap} />
          </div>
        )}

        <ProfileInspector
          person={selectedPerson}
          graph={graph}
          lang={lang}
          labels={u.insp}
          fbLabels={u.fb}
          onClose={() => setSelectedId(null)}
          onSelectPerson={selectPerson}
          onOpenLightbox={(src, caption) => setLightbox({ src, caption })}
          onOpenFeedback={(nodeId, field) => setFeedback({ open: true, nodeId, field })}
        />
      </div>

      <nav className="mobile-nav">
        {(
          [
            ['visual', '🌳', u.mtabs.visual],
            ['list', '👨‍👩‍👧‍👦', u.mtabs.list],
            ['gallery', '🖼️', u.mtabs.gallery],
            ['doc1942', '📜', u.mtabs.doc1942],
            ['history', '🏛️', u.mtabs.history]
          ] as [ViewId, string, string][]
        ).map(([vId, icon, label]) => (
          <button
            key={vId}
            type="button"
            className={`m-nav-btn${view === vId ? ' active' : ''}`}
            onClick={() => handleSwitchView(vId)}
          >
            <span className="m-nav-icon">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {lightbox && (
        <Lightbox src={lightbox.src} caption={lightbox.caption} onClose={() => setLightbox(null)} />
      )}

      <FeedbackModal
        open={feedback.open}
        initialNodeId={feedback.nodeId}
        initialField={feedback.field}
        graph={graph}
        lang={lang}
        fb={u.fb}
        inspLabels={u.insp}
        onClose={() => setFeedback(f => ({ ...f, open: false }))}
        onToast={showToast}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
