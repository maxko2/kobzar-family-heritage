import React, { useEffect, useState } from 'react';
import type { Lang } from '../types/tree';
import type { FamilyGraph } from '../utils/graph';
import { FEEDBACK_CONFIG } from '../data/media';

interface FeedbackModalProps {
  open: boolean;
  initialNodeId: string | null;
  initialField: string;
  graph: FamilyGraph;
  lang: Lang;
  fb: {
    title: string;
    targetLbl: string;
    optGeneral: string;
    optNewPerson: string;
    groupPeople: string;
    fieldLbl: string;
    fields: Record<string, string>;
    currentLbl: string;
    emptyVal: string;
    suggLbl: string;
    suggPh: string;
    senderLbl: string;
    senderPh: string;
    contactLbl: string;
    contactPh: string;
    submitDirect: string;
    submitEmail: string;
    sending: string;
    waBtn: string;
    copyBtn: string;
    sentOk: string;
    sentEmailFallback: string;
    copiedMsg: string;
    needText: string;
  };
  inspLabels: {
    parents: string;
    spouse: string;
    formerSpouse: string;
    kids: string;
  };
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  initialNodeId,
  initialField,
  graph,
  lang,
  fb,
  inspLabels,
  onClose,
  onToast
}) => {
  const [target, setTarget] = useState('__general__');
  const [field, setField] = useState('name');
  const [suggestion, setSuggestion] = useState('');
  const [sender, setSender] = useState('');
  const [contact, setContact] = useState('');
  const [hp, setHp] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'info' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialNodeId && graph.nodeMap[initialNodeId]) {
      setTarget(initialNodeId);
      setField(fb.fields[initialField] ? initialField : 'name');
    } else {
      setTarget(initialField === 'new_person' ? '__new_person__' : '__general__');
      setField('name');
    }
    setSuggestion('');
    setStatus(null);
  }, [open, initialNodeId, initialField, graph.nodeMap, fb.fields]);

  if (!open) return null;

  const isNode = Boolean(graph.nodeMap[target]);

  const getCurrentFieldSummary = (nodeId: string, fieldKey: string): string => {
    const n = graph.nodeMap[nodeId];
    if (!n) return '';
    const tr = n.t[lang];
    if (fieldKey === 'name') return `${tr.name} | ${n.orig}`;
    if (fieldKey === 'years') return tr.years;
    if (fieldKey === 'flag') return tr.flag;
    if (fieldKey === 'role') return tr.role;
    if (fieldKey === 'bio') return tr.bio;
    if (fieldKey === 'photo') {
      const urls = [n.link, ...(n.links || []).map(l => l.url)].filter(Boolean);
      return tr.src + (urls.length ? ` (${urls.join(' | ')})` : '');
    }
    if (fieldKey === 'relations') {
      const names = (ids?: string[]) =>
        (ids || []).map(id => (graph.nodeMap[id] ? graph.nodeMap[id].t[lang].name : id)).join(', ');
      const parts: string[] = [];
      if (graph.parentsOf[nodeId]?.length) parts.push(`${inspLabels.parents}: ${names(graph.parentsOf[nodeId])}`);
      if (graph.spouseOf[nodeId]?.length) parts.push(`${inspLabels.spouse}: ${names(graph.spouseOf[nodeId])}`);
      if (graph.formerSpouseOf[nodeId]?.length) parts.push(`${inspLabels.formerSpouse}: ${names(graph.formerSpouseOf[nodeId])}`);
      if (graph.childrenOf[nodeId]?.length) parts.push(`${inspLabels.kids}: ${names(graph.childrenOf[nodeId])}`);
      return parts.join('\n') || fb.emptyVal;
    }
    return `${tr.name} (${tr.years})`;
  };

  const buildPayload = () => {
    const n = isNode ? graph.nodeMap[target] : null;
    const fieldKey = isNode ? field : target === '__new_person__' ? 'new_person' : 'general';
    return {
      timestamp: new Date().toISOString(),
      type: isNode ? 'card_fix' : target === '__new_person__' ? 'new_person' : 'general_feedback',
      personId: isNode ? target : '',
      personName: n ? `${n.t.he.name} (${n.orig})` : target === '__new_person__' ? 'New Relative' : 'General Site',
      field: fieldKey,
      fieldLabel: isNode ? fb.fields[fieldKey] || fieldKey : fieldKey,
      currentValue: isNode ? getCurrentFieldSummary(target, fieldKey) : '',
      suggestion: suggestion.trim(),
      senderName: sender.trim(),
      senderContact: contact.trim(),
      language: lang,
      pageUrl: window.location.href,
      honeypot: hp.trim()
    };
  };

  const formatPlainText = (p: ReturnType<typeof buildPayload>) =>
    [
      `${FEEDBACK_CONFIG.subjectTag} ${p.personName} — ${p.fieldLabel}`,
      `Type: ${p.type}`,
      p.personId ? `Person ID: ${p.personId}` : '',
      `Person: ${p.personName}`,
      `Field: ${p.field} (${p.fieldLabel})`,
      p.currentValue ? `Current Value: ${p.currentValue}` : '',
      `Suggested Correction:\n${p.suggestion}`,
      p.senderName ? `Submitted By: ${p.senderName}` : '',
      p.senderContact ? `Contact: ${p.senderContact}` : '',
      `Language: ${p.language}`,
      `Time: ${p.timestamp}`
    ]
      .filter(Boolean)
      .join('\n');

  const openMailto = (p: ReturnType<typeof buildPayload>) => {
    const subj = `${FEEDBACK_CONFIG.subjectTag} ${p.personName} — ${p.field}`;
    const body = formatPlainText(p);
    window.location.href = `mailto:${encodeURIComponent(FEEDBACK_CONFIG.emailTo)}?subject=${encodeURIComponent(
      subj
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (payload.honeypot) {
      onClose();
      return;
    }
    if (!payload.suggestion) {
      setStatus({ kind: 'err', msg: fb.needText });
      return;
    }
    if (FEEDBACK_CONFIG.webhookUrl) {
      setSending(true);
      try {
        await fetch(FEEDBACK_CONFIG.webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        setStatus({ kind: 'ok', msg: fb.sentOk });
        onToast(fb.sentOk);
        setSuggestion('');
      } catch {
        openMailto(payload);
        setStatus({ kind: 'info', msg: fb.sentEmailFallback });
      } finally {
        setSending(false);
      }
    } else {
      openMailto(payload);
      setStatus({ kind: 'info', msg: fb.sentEmailFallback });
    }
  };

  const handleWhatsApp = () => {
    const payload = buildPayload();
    if (!payload.suggestion) {
      setStatus({ kind: 'err', msg: fb.needText });
      return;
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(formatPlainText(payload)), '_blank');
  };

  const handleCopy = async () => {
    const payload = buildPayload();
    if (!payload.suggestion) {
      setStatus({ kind: 'err', msg: fb.needText });
      return;
    }
    try {
      await navigator.clipboard.writeText(formatPlainText(payload));
      setStatus({ kind: 'ok', msg: fb.copiedMsg });
      onToast(fb.copiedMsg);
    } catch {
      setStatus({ kind: 'info', msg: formatPlainText(payload) });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{fb.title}</h3>
          <button type="button" className="btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            style={{ display: 'none' }}
            aria-hidden="true"
            value={hp}
            onChange={e => setHp(e.target.value)}
          />

          <div className="fb-field">
            <label className="fb-label">{fb.targetLbl}</label>
            <select className="fb-select" value={target} onChange={e => setTarget(e.target.value)}>
              <option value="__general__">{fb.optGeneral}</option>
              <option value="__new_person__">{fb.optNewPerson}</option>
              <optgroup label={fb.groupPeople}>
                {graph.nodes.map(n => (
                  <option key={n.id} value={n.id}>
                    {n.t[lang].name} ({n.t[lang].years})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {isNode && (
            <>
              <div className="fb-field">
                <label className="fb-label">{fb.fieldLbl}</label>
                <select className="fb-select" value={field} onChange={e => setField(e.target.value)}>
                  {Object.entries(fb.fields).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="fb-field">
                <label className="fb-label">{fb.currentLbl}</label>
                <div className="fb-current-box">{getCurrentFieldSummary(target, field) || fb.emptyVal}</div>
              </div>
            </>
          )}

          <div className="fb-field">
            <label className="fb-label">{fb.suggLbl}</label>
            <textarea
              className="fb-textarea"
              placeholder={fb.suggPh}
              required
              autoFocus
              value={suggestion}
              onChange={e => setSuggestion(e.target.value)}
            />
          </div>

          <div className="fb-grid-2">
            <div className="fb-field">
              <label className="fb-label">{fb.senderLbl}</label>
              <input
                className="fb-input"
                type="text"
                placeholder={fb.senderPh}
                value={sender}
                onChange={e => setSender(e.target.value)}
              />
            </div>
            <div className="fb-field">
              <label className="fb-label">{fb.contactLbl}</label>
              <input
                className="fb-input"
                type="text"
                placeholder={fb.contactPh}
                value={contact}
                onChange={e => setContact(e.target.value)}
              />
            </div>
          </div>

          <div className="fb-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={sending}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {sending ? fb.sending : FEEDBACK_CONFIG.webhookUrl ? fb.submitDirect : fb.submitEmail}
            </button>
            <button type="button" className="btn" onClick={handleWhatsApp}>
              {fb.waBtn}
            </button>
            <button type="button" className="btn" onClick={handleCopy}>
              {fb.copyBtn}
            </button>
          </div>

          {status && <div className={`fb-status ${status.kind}`}>{status.msg}</div>}
        </form>
      </div>
    </div>
  );
};
