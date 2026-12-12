import {useEffect, useMemo, useState, ReactNode} from 'react';
import {onValue, ref, push, set, update, remove} from 'firebase/database';
import {X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Upload, Inbox} from 'lucide-react';
import {auth, db, CLOUD} from './firebase';

export type Row = {id: string; [k: string]: unknown};
export const str = (v: unknown) => (v == null ? '' : String(v));
export const num = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0);
export const fmt = (t: unknown) => (t ? new Date(num(t)).toLocaleString('en-GB', {day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : 'N/A');
export const fmtD = (t: unknown) => (t ? new Date(num(t)).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : 'N/A');

export function useList(path: string) {
  const [items, setItems] = useState<Row[] | null>(null); const [error, setError] = useState('');
  useEffect(() => onValue(ref(db, path), s => {
    const v = (s.val() || {}) as Record<string, object>;
    setItems(Object.entries(v).map(([id, x]) => ({id, ...x}) as Row)); setError('');
  }, e => { setItems([]); setError(e.message); }), [path]);
  return {items, error};
}
export function useObject(path: string) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  useEffect(() => onValue(ref(db, path), s => setData((s.val() || {}) as Record<string, unknown>), () => setData({})), [path]);
  return data;
}
export async function log(text: string, type: string) { await set(push(ref(db, 'activity')), {text, type, at: Date.now(), by: auth.currentUser?.email || ''}); }
export const create = async (path: string, d: object) => { const r = push(ref(db, path)); await set(r, {...d, createdAt: Date.now()}); return r.key as string; };
export const patch = (path: string, id: string, d: object) => update(ref(db, `${path}/${id}`), {...d, updatedAt: Date.now()});
export const del = (path: string, id: string) => remove(ref(db, `${path}/${id}`));
export const put = (path: string, d: object) => update(ref(db, path), d);
export const notify = (toUid: string, title: string, body: string, type: string) => create('notifications', {toUid, title, body, type, read: false});
export const bookingId = () => { const d = new Date(); const p = (n: number) => String(n).padStart(2, '0'); return `HC-${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; };

export const cld = (url: string, w = 200) => (url.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,c_fill,g_face,w_${w},h_${w}/`) : url);
export type Uploaded = {url: string; publicId: string; type: string; format: string; bytes: number};
export function uploadFile(file: File, onPct: (p: number) => void, folder = 'homigo/admin'): Promise<Uploaded> {
  return new Promise((res, rej) => {
    if (!CLOUD.name || !CLOUD.preset) return rej(new Error('Cloudinary is not configured (cloud name / upload preset missing).'));
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CLOUD.preset); fd.append('folder', folder);
    const x = new XMLHttpRequest(); x.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD.name}/auto/upload`);
    x.upload.onprogress = e => e.lengthComputable && onPct(Math.round(e.loaded / e.total * 100));
    x.onload = () => { const r = JSON.parse(x.responseText); x.status === 200 ? res({url: r.secure_url, publicId: r.public_id, type: r.resource_type, format: r.format || '', bytes: r.bytes}) : rej(new Error(r.error?.message || 'Upload failed')); };
    x.onerror = () => rej(new Error('Network error during upload.')); x.send(fd);
  });
}
export function exportCsv(name: string, cols: {label: string; get: (r: Row) => unknown}[], rows: Row[]) {
  const q = (v: unknown) => `"${str(v).replace(/"/g, '""')}"`;
  const body = [cols.map(c => q(c.label)).join(','), ...rows.map(r => cols.map(c => q(c.get(r))).join(','))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type: 'text/csv'})); a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
}

export function Pill({s}: {s: string}) {
  const k = s.toUpperCase();
  const c = ['APPROVED', 'CONFIRMED', 'ACTIVE'].includes(k) ? 'ok' : k === 'PENDING' ? 'warn' : ['REJECTED', 'CANCELLED', 'DECLINED'].includes(k) ? 'bad' : k === 'COMPLETED' ? 'teal' : 'grey';
  return <span className={`pill ${c}`}><i/>{s || 'N/A'}</span>;
}
export function Avatar({name, url, size = 38, fallback}: {name: string; url?: string; size?: number; fallback?: string}) {
  return url ? <img className="avatar" style={{width: size, height: size}} src={cld(url, size * 2)} alt={name}/> :
    fallback ? <img className="avatar char-av" style={{width: size, height: size}} src={fallback} alt={name} loading="lazy"/> :
    <span className="avatar ph" style={{width: size, height: size, fontSize: size * .4}}>{(name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>;
}
function useEsc(fn: () => void) { useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && fn(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [fn]); }
export function Modal({title, onClose, children, wide}: {title: string; onClose: () => void; children: ReactNode; wide?: boolean}) {
  useEsc(onClose);
  return <div className="overlay" onClick={onClose}><div data-lenis-prevent className={`modal ${wide ? 'wide' : ''}`} onClick={e => e.stopPropagation()} role="dialog" aria-label={title}>
    <div className="mhead"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18}/></button></div>{children}</div></div>;
}
export function Drawer({title, sub, onClose, children, footer}: {title: string; sub?: string; onClose: () => void; children: ReactNode; footer?: ReactNode}) {
  useEsc(onClose);
  return <div className="overlay right" onClick={onClose}><aside className="drawer" onClick={e => e.stopPropagation()} role="dialog" aria-label={title}>
    <div className="dhead"><div><h2>{title}</h2>{sub && <p className="muted">{sub}</p>}</div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
    <div className="dbody" data-lenis-prevent>{children}</div>{footer && <div className="dfoot">{footer}</div>}</aside></div>;
}
export const KV = ({k, v}: {k: string; v: ReactNode}) => <div className="kv"><span>{k}</span><b>{v || 'N/A'}</b></div>;
export function Typewriter({text, speed = 38}: {text: string; speed?: number}) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); const t = setInterval(() => setN(x => (x >= text.length ? (clearInterval(t), x) : x + 1)), speed); return () => clearInterval(t); }, [text, speed]);
  return <span>{text.slice(0, n)}<i className="caret"/></span>;
}
export function Count({to}: {to: number}) {
  const [v, setV] = useState(0);
  useEffect(() => { let f = 0; const t0 = performance.now(); const tick = (t: number) => { const p = Math.min(1, (t - t0) / 700); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) f = requestAnimationFrame(tick); }; f = requestAnimationFrame(tick); return () => cancelAnimationFrame(f); }, [to]);
  return <>{v}</>;
}
export const Empty = ({text, art}: {text: string; art?: ReactNode}) => <div className="empty">{art || <Inbox size={30}/>}<p>{text}</p></div>;

export type Col = {key: string; label: string; sort?: (r: Row) => string | number; render?: (r: Row) => ReactNode; right?: boolean};
export function DataTable({rows, cols, onRow, loading, emptyText, emptyArt, pageSize = 25}: {rows: Row[]; cols: Col[]; onRow?: (r: Row) => void; loading?: boolean; emptyText: string; emptyArt?: ReactNode; pageSize?: number}) {
  const [sk, setSk] = useState(''); const [dir, setDir] = useState(1); const [pg, setPg] = useState(0);
  const sorted = useMemo(() => { const c = cols.find(x => x.key === sk); if (!c?.sort) return rows; const g = c.sort; return [...rows].sort((a, b) => (g(a) > g(b) ? 1 : g(a) < g(b) ? -1 : 0) * dir); }, [rows, sk, dir, cols]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize)); useEffect(() => { if (pg >= pages) setPg(0); }, [pages, pg]);
  const view = sorted.slice(pg * pageSize, pg * pageSize + pageSize);
  return <><div className="tablewrap"><table><thead><tr>{cols.map(c => <th key={c.key} className={c.right ? 'r' : ''}>
    {c.sort ? <button className="th" onClick={() => { sk === c.key ? setDir(-dir) : (setSk(c.key), setDir(1)); }}>{c.label}{sk === c.key ? (dir === 1 ? <ChevronUp size={14}/> : <ChevronDown size={14}/>) : null}</button> : c.label}</th>)}</tr></thead>
    <tbody>{loading && [1, 2, 3, 4].map(i => <tr key={i}><td colSpan={cols.length}><div className="skel"/></td></tr>)}
      {!loading && view.length === 0 && <tr><td colSpan={cols.length}><Empty text={emptyText} art={emptyArt}/></td></tr>}
      {view.map((r, i) => <tr key={r.id} tabIndex={onRow ? 0 : undefined} className={onRow ? 'click' : ''} style={{animationDelay: `${Math.min(i, 8) * 35}ms`}} onClick={() => onRow?.(r)} onKeyDown={e => e.key === 'Enter' && onRow?.(r)}>
        {cols.map(c => <td key={c.key} className={c.right ? 'r' : ''}>{c.render ? c.render(r) : (str(r[c.key]) || 'N/A')}</td>)}</tr>)}</tbody></table></div>
    {sorted.length > pageSize && <div className="pager"><span className="muted">{pg * pageSize + 1}-{Math.min(sorted.length, (pg + 1) * pageSize)} of {sorted.length}</span>
      <button className="icon-btn" disabled={pg === 0} onClick={() => setPg(pg - 1)} aria-label="Previous"><ChevronLeft size={18}/></button>
      <button className="icon-btn" disabled={pg >= pages - 1} onClick={() => setPg(pg + 1)} aria-label="Next"><ChevronRight size={18}/></button></div>}</>;
}

export type Opt = string | {v: string; l: string};
export type Field = {key: string; label: string; type?: 'text' | 'tel' | 'number' | 'email' | 'date' | 'select' | 'textarea' | 'image'; options?: Opt[] | ((f: Record<string, string>) => Opt[]); req?: boolean; full?: boolean};
export function FormModal({title, fields, initial, onSave, onClose}: {title: string; fields: Field[]; initial: Record<string, string>; onSave: (d: Record<string, string>) => Promise<void>; onClose: () => void}) {
  const [f, setF] = useState(initial); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [pct, setPct] = useState<number | null>(null);
  const opts = (fd: Field): {v: string; l: string}[] => ((typeof fd.options === 'function' ? fd.options(f) : fd.options) || []).map(o => (typeof o === 'string' ? {v: o, l: o} : o));
  async function pick(k: string, file: File) { try { setPct(0); const u = await uploadFile(file, setPct); setF(p => ({...p, [k]: u.url, [`${k}PublicId`]: u.publicId})); } catch (e) { setErr((e as Error).message); } setPct(null); }
  return <Modal title={title} onClose={onClose} wide><form className="grid2" onSubmit={async e => { e.preventDefault(); setBusy(true); setErr(''); try { await onSave(f); onClose(); } catch (x) { setErr((x as Error).message); setBusy(false); } }}>
    {fields.map(fd => <label key={fd.key} className={fd.full || fd.type === 'textarea' || fd.type === 'image' ? 'full' : ''}>{fd.label}{fd.req && ' *'}
      {fd.type === 'select' ? <select required={fd.req} value={f[fd.key] || ''} onChange={e => setF({...f, [fd.key]: e.target.value})}><option value="">Select</option>{opts(fd).map(o => <option key={o.v} value={o.v}>{o.l}</option>)}</select>
        : fd.type === 'textarea' ? <textarea rows={3} value={f[fd.key] || ''} onChange={e => setF({...f, [fd.key]: e.target.value})}/>
        : fd.type === 'image' ? <div className="imgpick">{f[fd.key] ? <Avatar name="" url={f[fd.key]} size={56}/> : <span className="avatar ph" style={{width: 56, height: 56}}><Upload size={18}/></span>}
          <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && pick(fd.key, e.target.files[0])}/>{pct !== null && <small>{pct}%</small>}</div>
        : <input required={fd.req} type={fd.type || 'text'} value={f[fd.key] || ''} onChange={e => setF({...f, [fd.key]: e.target.value})}/>}</label>)}
    {err && <div className="alert full">{err}</div>}
    <div className="full row"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy || pct !== null}>{busy ? <span className="spin"/> : 'Save'}</button></div></form></Modal>;
}
export function ReasonDialog({title, label, options, confirmText, danger, onConfirm, onClose}: {title: string; label: string; options?: string[]; confirmText: string; danger?: boolean; onConfirm: (reason: string) => Promise<void>; onClose: () => void}) {
  const [o, setO] = useState(''); const [t, setT] = useState(''); const [busy, setBusy] = useState(false);
  const reason = [o, t].filter(Boolean).join(': ');
  return <Modal title={title} onClose={onClose}><div className="grid1">
    {options && <label>{label}<select value={o} onChange={e => setO(e.target.value)}><option value="">Select reason</option>{options.map(x => <option key={x}>{x}</option>)}</select></label>}
    <label>Details{!options && ' *'}<textarea rows={3} value={t} onChange={e => setT(e.target.value)}/></label>
    <div className="row"><button className="btn ghost" onClick={onClose}>Back</button><button className={`btn ${danger ? 'danger' : ''}`} disabled={!reason || busy} onClick={async () => { setBusy(true); await onConfirm(reason); onClose(); }}>{busy ? <span className="spin"/> : confirmText}</button></div></div></Modal>;
}
export function TypedConfirm({title, word, text, onConfirm, onClose}: {title: string; word: string; text: string; onConfirm: () => Promise<void>; onClose: () => void}) {
  const [v, setV] = useState(''); const [busy, setBusy] = useState(false);
  return <Modal title={title} onClose={onClose}><div className="grid1"><p>{text}</p><label>Type <b>{word}</b> to confirm<input value={v} onChange={e => setV(e.target.value)}/></label>
    <div className="row"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn danger" disabled={v !== word || busy} onClick={async () => { setBusy(true); await onConfirm(); onClose(); }}>{busy ? <span className="spin"/> : 'Confirm'}</button></div></div></Modal>;
}
