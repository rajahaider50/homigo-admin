import {useEffect, useState, FormEvent, ReactNode} from 'react';
import {Info, Users, Stethoscope, CalendarCheck, ShieldCheck, Check, X, Ban, Plus, Pencil, Trash2, Search, Download, Upload, FileText, Film, Link2, ImageUp, Activity as ActIcon, RotateCcw, Phone, MapPin, Star, FileCheck2} from 'lucide-react';
import {Hero, Story} from './cinema';
import {Character, ProBanner, PatBanner, Celebrate, proAvatar, proChar, familyChar, familyAvatar} from './characters';
import {EmailAuthProvider, reauthenticateWithCredential, updatePassword} from 'firebase/auth';
import {getDocs, query, collection, where, deleteDoc, doc} from 'firebase/firestore';
import {auth, CLOUD, firebaseReady, firestoreReady, firestore, ADMIN_EMAIL} from './firebase';
import {getPhaseResults, runPhaseCheck, PhaseName, PhaseResult} from './status';
import {Row, useList, useObject, str, num, fmt, fmtD, Pill, Avatar, Modal, Drawer, KV, Count, DataTable, Col, FormModal, Field, ReasonDialog, TypedConfirm, create, patch, del, put, log, notify, emailNotify, bookingId, uploadFile, exportCsv, Empty, apiFetch} from './lib';

export const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi'];
export const PROFESSIONS = ['Doctor', 'Nurse', 'Physiotherapist', 'Midwife', 'Home Care Assistant', 'Other'];
const SPEC: Record<string, string[]> = {
  Doctor: ['General Physician', 'Pediatrician', 'Cardiologist', 'Dermatologist', 'Gynecologist', 'Orthopedic'],
  Nurse: ['General Nurse', 'Home Care Nurse', 'ICU Nurse', 'Elderly Care Nurse'],
  Physiotherapist: ['Sports Physio', 'Neuro Physio', 'Ortho Physio', 'Geriatric Physio'],
  Midwife: ['Midwife'], 'Home Care Assistant': ['Home Care Assistant'], Other: ['Lab Assistant', 'Other']};
export type Focus = {id: string; tick: number} | null;
const INTRO: Record<string, {lead: string; tips: string[]}> = {
  Overview: {lead: 'This is your live control room. Every number and chart reads straight from Firestore, so it changes the moment a patient, professional or booking changes.', tips: ['Scroll the dark story section to see totals one by one.', 'Click any stat card to jump to that list.', 'Pending approvals are professionals waiting for your decision.']},
  Professionals: {lead: 'Doctors, nurses and therapists who registered in the Professional app. Only APPROVED professionals are visible to patients.', tips: ['Open a row to see photo, documents and full status history.', 'Approve or Reject (a reason is required to reject). Rejected people can fix and re-apply.', 'Suspend hides a professional and flags their open bookings.', 'Use Export CSV to download the filtered list.']},
  Patients: {lead: 'People who signed up in the Patient app. Medical notes are only visible here, to the admin.', tips: ['Open a row to see family members and appointment history.', 'Suspend blocks sign-in; Delete is a soft delete and keeps booking history.']},
  Appointments: {lead: 'Every booking between a patient and a professional, with its full status timeline.', tips: ['Filter by status, professional or date range.', 'Cancel needs a reason and notifies both sides.', 'New appointment checks that the slot is free before saving.']},
  'Media Library': {lead: 'Images, video, PDF and other files stored on Cloudinary. Links are saved in the database so the apps can reuse them.', tips: ['Upload shows live progress.', 'Copy link gives the public Cloudinary URL.', 'Remove only deletes the library entry; delete the file itself from the Cloudinary dashboard.']},
  'Activity Log': {lead: 'An append-only record of what admins did, for accountability.', tips: ['Search by action or admin email, filter by type.', 'Export CSV to share an audit trail.']},
  Settings: {lead: 'Your account, app texts and service connections.', tips: ['Changing the password asks for the current one first.', 'The disclaimer and emergency number are saved to Firestore and mirrored to the Realtime Database for the apps to read.', 'Setup & Integrations shows the live provider credential status.']}};
function Intro({id}: {id: string}) {
  const k = `hc-intro-${id}`; const [open, setOpen] = useState(() => { try { return localStorage.getItem(k) !== '0'; } catch { return true; } });
  const set = (v: boolean) => { setOpen(v); try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* storage unavailable */ } };
  const c = INTRO[id]; if (!c) return null;
  if (!open) return <button className="link guide" onClick={() => set(true)}><Info size={15}/>Show page guide</button>;
  return <div className="intro"><span className="iicon"><Info size={20}/></span><div><b>About this page</b><p>{c.lead}</p><ul>{c.tips.map(t => <li key={t}>{t}</li>)}</ul></div><button className="btn sm ghost" onClick={() => set(false)}>Hide</button></div>;
}
const Head = ({t, s, children}: {t: string; s?: string; children?: ReactNode}) => <><div className="phead"><div><h1>{t}</h1>{s && <p className="muted">{s}</p>}</div><div className="row nm">{children}</div></div><Intro id={t}/></>;
const Err = ({e}: {e: string}) => e ? <div className="alert">Database error: {e}. Publish the rules from database.rules.json and sign in as the admin.</div> : null;

/* ---------------- Dashboard ---------------- */
export function Dashboard({go}: {go: (p: string, id?: string) => void}) {
  const p = useList('professionals').items, pa = useList('patients').items, ap = useList('appointments').items, ac = useList('auditLogs').items;
  const [setup, setSetup] = useState<{ready?: boolean; integrationsReady?: boolean; firebaseAdminConfigured?: boolean} | null>(null);
  useEffect(() => { fetch('/api/health').then(r => r.json()).then(setSetup).catch(() => { /* health banner is optional */ }); }, []);
  const today = new Date().toISOString().slice(0, 10);
  const days = Array.from({length: 7}, (_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return {k: d.toISOString().slice(0, 10), l: d.toLocaleDateString('en', {weekday: 'short'})}; });
  const per = days.map(d => (ap || []).filter(a => a.date === d.k).length), mx = Math.max(1, ...per);
  const approved = (p || []).filter(x => x.status === 'APPROVED'), pend = (p || []).filter(x => x.status === 'PENDING');
  const cards = [{l: 'Total Patients', v: (pa || []).filter(x => x.status !== 'DELETED').length, i: Users, to: 'patients'}, {l: 'Approved Professionals', v: approved.length, i: Stethoscope, to: 'professionals'},
    {l: 'Pending Approvals', v: pend.length, i: ShieldCheck, w: true, to: 'professionals'}, {l: 'Total Appointments', v: ap?.length ?? 0, i: CalendarCheck, to: 'appointments'},
    {l: "Today's Appointments", v: (ap || []).filter(a => a.date === today).length, i: ActIcon, to: 'appointments'}, {l: 'Completed', v: (ap || []).filter(a => a.status === 'COMPLETED').length, i: Check, to: 'appointments'}];
  const by: Record<string, number> = {}; approved.forEach(x => { const k = str(x.specialty) || str(x.profession) || 'Other'; by[k] = (by[k] || 0) + 1; });
  const ents = Object.entries(by), tot = approved.length || 1, cols = ['#0D5C6A', '#26B3BD', '#F97E4E', '#F5B73B', '#16A34A', '#7C8B90']; let off = 0;
  const story = [{n: (pa || []).filter(x => x.status !== 'DELETED').length, label: 'Patients in your care', line: 'Families who trust Homigo Care to bring healthcare home.', color: '#26B3BD'},
    {n: approved.length, label: 'Verified professionals', line: 'Doctors, nurses and therapists approved by you, live right now.', color: '#F97E4E'},
    {n: ap?.length ?? 0, label: 'Appointments tracked', line: 'Every booking, confirmation and cancellation, in real time.', color: '#F5B73B'},
    {n: (ap || []).filter(a => a.status === 'COMPLETED').length, label: 'Visits completed', line: 'Care delivered at home, because care begins at home.', color: '#16A34A'}];
  return <div className="page"><Hero name="Admin" pending={pend.length} go={() => go('professionals')}/><Story items={story}/>
    {setup && !setup.ready && <div className="intro" style={{marginTop: 12}}><span className="iicon"><ShieldCheck size={20}/></span><div><b>Production setup is pending</b><p>Run the protected initializer once to create the Firestore collections, real settings, counters and the role=admin claim.</p></div><button className="btn sm" onClick={() => go('integrations')}>Open setup</button></div>}
    {setup?.ready && !setup.integrationsReady && <div className="intro" style={{marginTop: 12}}><span className="iicon"><ShieldCheck size={20}/></span><div><b>Provider credentials are not complete</b><p>Core backend is ready. Add the WhatsApp gateway key, EmailJS credentials and Cloudinary API key/secret in Setup to switch on live OTP, email and signed uploads.</p></div><button className="btn sm" onClick={() => go('integrations')}>Open integration setup</button></div>}
    <Head t="Overview" s="Live numbers. Every card updates in real time."/>
    <div className="stats">{cards.map((c, i) => <button key={c.l} className={`card stat ${c.w && c.v > 0 ? 'pulse' : ''}`} style={{animationDelay: `${i * 60}ms`}} onClick={() => go(c.to)}><span className="sicon"><c.i size={22}/></span><div><b><Count to={c.v}/></b><small>{c.l}</small></div></button>)}</div>
    <div className="three"><div className="card"><h3>Appointments, last 7 days</h3><div className="bars">{per.map((v, i) => <div key={i} className="bar"><span className="val">{v}</span><div className="fill" style={{height: `${(v / mx) * 100}%`, animationDelay: `${i * 70}ms`}}/><small>{days[i].l}</small></div>)}</div></div>
      <div className="card"><h3>Professionals by specialty</h3>{ents.length === 0 ? <Empty text="No approved professionals yet."/> : <div className="donutbox"><svg viewBox="0 0 42 42" width="150" height="150"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#E3ECEE" strokeWidth="5"/>
        {ents.map(([k, v], i) => { const pc = v / tot * 100, el = <circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={cols[i % 6]} strokeWidth="5" strokeDasharray={`${pc} ${100 - pc}`} strokeDashoffset={25 - off} className="arc"/>; off += pc; return el; })}</svg>
        <ul className="legend">{ents.map(([k, v], i) => <li key={k}><i style={{background: cols[i % 6]}}/>{k}<b>{v}</b></li>)}</ul></div>}</div>
      <div className="card"><div className="chead"><h3>Pending approvals</h3><button className="link" onClick={() => go('professionals')}>View all</button></div>
        {pend.length === 0 ? <Empty text="Nothing waiting for review."/> : <ul className="plist">{pend.slice(0, 5).map(x => <li key={x.id} onClick={() => go('professionals', x.id)}><Avatar name={str(x.fullName)} url={str(x.photoUrl)} size={36}/><div><b>{str(x.fullName)}</b><small>{str(x.specialty)} · {str(x.city)}</small></div><Pill s="PENDING"/></li>)}</ul>}</div></div>
    <div className="card"><h3>Recent activity</h3>{!ac || ac.length === 0 ? <Empty text="No activity yet."/> : <ul className="feed">{[...ac].sort((a, b) => num(b.at || b.createdAt) - num(a.at || a.createdAt)).slice(0, 8).map(a => <li key={a.id}><span className="dot"/><div><p>{str(a.summary || a.text || a.action)}</p><small>{fmt(a.at || a.createdAt)} · {str(a.by || a.actorEmail)}</small></div></li>)}</ul>}</div></div>;
}

/* ---------------- Professionals ---------------- */
export async function changePro(r: Row, status: string, reason = '') {
  return apiFetch('/api/admin/professional-status', 'POST', {uid: r.id, status, reason});
}

async function releaseSlots(appointmentId: string) {
  try {
    const snaps = await getDocs(query(collection(firestore, 'slotLocks'), where('appointmentId', '==', appointmentId)));
    await Promise.all(snaps.docs.map(d => deleteDoc(d.ref).catch(() => undefined)));
  } catch { /* slot locks are optional */ }
}

export async function openDoc(d: Record<string, unknown>) {
  const win = window.open('', '_blank');
  try {
    const publicId = str(d.publicId || d.public_id);
    if (publicId) {
      const qs = new URLSearchParams({publicId, resourceType: str(d.resourceType) || 'image'});
      if (d.format) qs.set('format', str(d.format));
      if (d.deliveryType || d.type === 'authenticated') qs.set('deliveryType', str(d.deliveryType || d.type || 'upload'));
      const res = await apiFetch(`/api/admin/doc-url?${qs.toString()}`);
      if (win) win.location.href = str((res as any).url);
      else window.location.href = str((res as any).url);
      return;
    }
    const url = str(d.url);
    if (!url) throw new Error('This document has no stored file link.');
    if (win) win.location.href = url; else window.location.href = url;
  } catch (e) {
    if (win) win.close();
    alert((e as Error).message || 'Could not open the document.');
  }
}
const proFields: Field[] = [{key: 'photoUrl', label: 'Profile photo', type: 'image'}, {key: 'fullName', label: 'Full name', req: true}, {key: 'phone', label: 'Phone (+92...)', type: 'tel', req: true}, {key: 'email', label: 'Email', type: 'email'},
  {key: 'gender', label: 'Gender', type: 'select', options: ['MALE', 'FEMALE', 'OTHER'], req: true}, {key: 'age', label: 'Age', type: 'number', req: true}, {key: 'city', label: 'City', type: 'select', options: CITIES, req: true},
  {key: 'profession', label: 'Profession', type: 'select', options: PROFESSIONS, req: true}, {key: 'specialty', label: 'Specialty', type: 'select', options: f => SPEC[f.profession] || [], req: true},
  {key: 'licenseNo', label: 'Licence no.'}, {key: 'experienceYears', label: 'Experience (years)', type: 'number', req: true}, {key: 'workMode', label: 'Work mode', type: 'select', options: ['HOME', 'CLINIC', 'BOTH']},
  {key: 'feePKR', label: 'Fee (PKR)', type: 'number'}, {key: 'bio', label: 'Bio (max 300)', type: 'textarea'}];
export function Professionals({focus}: {focus: Focus}) {
  const {items, error} = useList('professionals'); const [tab, setTab] = useState('ALL'); const [q, setQ] = useState(''); const [city, setCity] = useState(''); const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState<Row | 'new' | null>(null); const [dlg, setDlg] = useState<{k: string; r: Row} | null>(null); const [cele, setCele] = useState<string | null>(null);
  useEffect(() => { if (focus) { setSel(focus.id); setTab('ALL'); } }, [focus]);
  const all = items || [], cnt = (s: string) => all.filter(x => x.status === s).length;
  const rows = all.filter(r => (tab === 'ALL' ? r.status !== 'DELETED' : r.status === tab) && (!city || r.city === city) && [r.fullName, r.phone, r.specialty, r.city].some(v => str(v).toLowerCase().includes(q.toLowerCase())));
  const cur = all.find(x => x.id === sel);
  const cols: Col[] = [{key: 'n', label: 'Professional', sort: r => str(r.fullName), render: r => <div className="who"><Avatar name={str(r.fullName)} url={str(r.photoUrl)} fallback={proAvatar(str(r.profession))}/><div><b>{str(r.fullName)}</b><small>{str(r.phone)}</small></div></div>},
    {key: 'p', label: 'Profession', sort: r => str(r.profession), render: r => str(r.profession) || 'N/A'}, {key: 's', label: 'Specialty', sort: r => str(r.specialty), render: r => str(r.specialty) || 'N/A'}, {key: 'c', label: 'City', sort: r => str(r.city), render: r => str(r.city) || 'N/A'},
    {key: 'e', label: 'Exp.', sort: r => num(r.experienceYears), render: r => `${num(r.experienceYears)} yrs`}, {key: 'r', label: 'Rating', sort: r => num(r.avgRating), render: r => <span className="rate"><Star size={14}/>{num(r.avgRating).toFixed(1)}<small>({num(r.totalRatings)})</small></span>},
    {key: 't', label: 'Submitted', sort: r => num(r.createdAt), render: r => fmtD(r.createdAt)}, {key: 'st', label: 'Status', sort: r => str(r.status), render: r => <Pill s={str(r.status)}/>}];
  const save = async (d: Record<string, string>) => { const data = {...d, age: num(d.age), experienceYears: num(d.experienceYears), feePKR: num(d.feePKR), searchName: d.fullName.toLowerCase()};
    if (form === 'new') { await create('professionals', {...data, status: 'APPROVED', avgRating: 0, totalRatings: 0, statusHistory: [{status: 'APPROVED', at: Date.now(), by: auth.currentUser?.email || '', reason: 'Added by admin'}]}); await log(`Professional added: ${d.fullName}`, 'professional'); }
    else if (form) { await patch('professionals', form.id, data); await log(`Professional updated: ${d.fullName}`, 'professional'); } };
  const actions = (r: Row) => { const s = str(r.status); return <>
    {['PENDING', 'REJECTED', 'SUSPENDED'].includes(s) && <button className="btn sm" onClick={async () => { await changePro(r, 'APPROVED'); setCele(str(r.fullName)); }}><Check size={16}/>{s === 'SUSPENDED' ? 'Unsuspend' : 'Approve'}</button>}
    {s === 'PENDING' && <button className="btn sm ghost red" onClick={() => setDlg({k: 'reject', r})}><X size={16}/>Reject</button>}
    {s === 'APPROVED' && <button className="btn sm ghost red" onClick={() => setDlg({k: 'suspend', r})}><Ban size={16}/>Suspend</button>}
    <button className="btn sm ghost" onClick={() => setForm(r)}><Pencil size={16}/>Edit</button>
    {s !== 'DELETED' && <button className="btn sm ghost red" onClick={() => setDlg({k: 'delete', r})}><Trash2 size={16}/>Delete</button>}</>; };
  return <div className="page"><Head t="Professionals" s="Review, approve and manage home-care professionals.">
    <button className="btn sm ghost" onClick={() => exportCsv('professionals', [{label: 'Name', get: r => r.fullName}, {label: 'Phone', get: r => r.phone}, {label: 'Profession', get: r => r.profession}, {label: 'Specialty', get: r => r.specialty}, {label: 'City', get: r => r.city}, {label: 'Status', get: r => r.status}], rows)}><Download size={16}/>Export CSV</button>
    <button className="btn sm" onClick={() => setForm('new')}><Plus size={16}/>Add professional</button></Head><Err e={error}/>
    <ProBanner tab={tab} count={tab === 'ALL' ? all.filter(x => x.status !== 'DELETED').length : cnt(tab)} total={all.filter(x => x.status !== 'DELETED').length} live={cnt('APPROVED')}/>
    <div className="card"><div className="tabs">{[['ALL', 'All', all.filter(x => x.status !== 'DELETED').length], ['PENDING', 'Pending', cnt('PENDING')], ['APPROVED', 'Approved', cnt('APPROVED')], ['REJECTED', 'Rejected', cnt('REJECTED')], ['SUSPENDED', 'Suspended', cnt('SUSPENDED')]].map(([k, l, n]) => <button key={k as string} className={tab === k ? 'on' : ''} onClick={() => setTab(k as string)}>{l}<em>{n}</em></button>)}</div>
      <div className="tools"><div className="field slim"><Search size={16}/><input placeholder="Search name, phone, specialty" value={q} onChange={e => setQ(e.target.value)}/></div><select value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></div>
      <DataTable rows={rows} cols={cols} loading={items === null} onRow={r => setSel(r.id)} emptyText="No professionals here yet. Registrations from the app appear instantly." emptyArt={<Character k="empty" height={300}/>}/></div>
    {cur && <Drawer title={str(cur.fullName)} sub={`${str(cur.specialty)} · ${str(cur.city)}`} onClose={() => setSel(null)} footer={<>{actions(cur)}</>}>
      <div className="hero"><Avatar name={str(cur.fullName)} url={str(cur.photoUrl)} size={96} fallback={proAvatar(str(cur.profession))}/><div><Pill s={str(cur.status)}/>{!!cur.reason && <p className="note">Reason: {str(cur.reason)}</p>}</div><Character k={proChar(str(cur.profession))} height={150} ambient={false}/></div>
      <div className="kvs"><KV k="Phone" v={str(cur.phone)}/><KV k="Email" v={str(cur.email)}/><KV k="Gender" v={str(cur.gender)}/><KV k="Age" v={str(cur.age)}/><KV k="Profession" v={str(cur.profession)}/><KV k="Licence no." v={str(cur.licenseNo)}/><KV k="Experience" v={`${num(cur.experienceYears)} years`}/><KV k="Work mode" v={str(cur.workMode)}/><KV k="Fee" v={cur.feePKR ? `PKR ${num(cur.feePKR)}` : 'Fee on Visit'}/><KV k="Rating" v={`${num(cur.avgRating).toFixed(1)} (${num(cur.totalRatings)})`}/><KV k="Registered" v={fmt(cur.createdAt)}/></div>
      {!!cur.bio && <><h4>Bio</h4><p>{str(cur.bio)}</p></>}
      <h4>Documents</h4>{Array.isArray(cur.documents) && cur.documents.length ? <ul className="docs">{(cur.documents as Record<string, unknown>[]).map((d, i) => <li key={i}><FileCheck2 size={18}/><span>{str(d.type)} · {str(d.fileName)}</span>{(!!d.url || !!d.publicId) && <button className="link" onClick={() => openDoc(d)}>View</button>}</li>)}</ul> : <p className="muted">No documents uploaded.</p>}
      <h4>Status history</h4><ol className="timeline">{(Array.isArray(cur.statusHistory) ? (cur.statusHistory as Record<string, unknown>[]) : []).map((h, i) => <li key={i}><i/><div><b>{str(h.status)}</b><small>{fmt(h.at)} · {str(h.by) || 'system'}</small>{!!h.reason && <p>{str(h.reason)}</p>}</div></li>)}</ol></Drawer>}
    {form && <FormModal title={form === 'new' ? 'Add professional' : 'Edit professional'} fields={proFields} initial={form === 'new' ? {} : Object.fromEntries(proFields.map(f => [f.key, str(form[f.key])]))} onSave={save} onClose={() => setForm(null)}/>}
    {cele && <Celebrate name={cele} onDone={() => setCele(null)}/>}
    {dlg?.k === 'reject' && <ReasonDialog title="Reject application" label="Reason" options={['Incomplete Info', 'Invalid Photo', 'Wrong Specialty', 'Other']} confirmText="Reject" danger onConfirm={x => changePro(dlg.r, 'REJECTED', x)} onClose={() => setDlg(null)}/>}
    {dlg?.k === 'suspend' && <ReasonDialog title="Suspend professional" label="Reason" confirmText="Suspend" danger onConfirm={x => changePro(dlg.r, 'SUSPENDED', x)} onClose={() => setDlg(null)}/>}
    {dlg?.k === 'delete' && <TypedConfirm title="Delete professional" word="DELETE" text={`${str(dlg.r.fullName)} will be removed from the app. History is kept.`} onConfirm={() => changePro(dlg.r, 'DELETED', 'Deleted by admin')} onClose={() => setDlg(null)}/>}</div>;
}

/* ---------------- Patients ---------------- */
const patFields: Field[] = [{key: 'avatarUrl', label: 'Photo', type: 'image'}, {key: 'fullName', label: 'Full name', req: true}, {key: 'phone', label: 'Phone (+92...)', type: 'tel', req: true}, {key: 'age', label: 'Age', type: 'number', req: true}, {key: 'gender', label: 'Gender', type: 'select', options: ['MALE', 'FEMALE', 'OTHER'], req: true}, {key: 'city', label: 'City', type: 'select', options: CITIES, req: true}, {key: 'medicalNotes', label: 'Medical notes', type: 'textarea'}];
export function Patients({focus}: {focus: Focus}) {
  const {items, error} = useList('patients'); const ap = useList('appointments').items || []; const [q, setQ] = useState(''); const [st, setSt] = useState(''); const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState<Row | 'new' | null>(null); const [dlg, setDlg] = useState<{k: string; r: Row} | null>(null);
  useEffect(() => { if (focus) setSel(focus.id); }, [focus]);
  const hist = (r: Row) => ap.filter(a => a.patientId === r.id || (!a.patientId && a.patientName === r.fullName));
  const rows = (items || []).filter(r => r.status !== 'DELETED' && (!st || r.status === st) && [r.fullName, r.phone, r.city].some(v => str(v).toLowerCase().includes(q.toLowerCase())));
  const cur = (items || []).find(x => x.id === sel);
  const setS = async (r: Row, s: string, reason = '') => { await apiFetch('/api/admin/patient-status', 'POST', {uid: r.id, status: s, reason}); };
  const cols: Col[] = [{key: 'n', label: 'Patient', sort: r => str(r.fullName), render: r => <div className="who"><Avatar name={str(r.fullName)} url={str(r.avatarUrl)} fallback={familyAvatar('', str(r.gender), num(r.age))}/><div><b>{str(r.fullName)}</b><small>{str(r.phone)}</small></div></div>},
    {key: 'a', label: 'Age', sort: r => num(r.age), render: r => str(r.age) || 'N/A'}, {key: 'g', label: 'Gender', render: r => str(r.gender) || 'N/A'}, {key: 'c', label: 'City', sort: r => str(r.city), render: r => str(r.city) || 'N/A'},
    {key: 'b', label: 'Bookings', sort: r => hist(r).length, render: r => hist(r).length}, {key: 'j', label: 'Joined', sort: r => num(r.createdAt), render: r => fmtD(r.createdAt)}, {key: 's', label: 'Status', render: r => <Pill s={str(r.status) || 'ACTIVE'}/>}];
  return <div className="page"><Head t="Patients" s="Registered patients and their booking history.">
    <button className="btn sm ghost" onClick={() => exportCsv('patients', [{label: 'Name', get: r => r.fullName}, {label: 'Phone', get: r => r.phone}, {label: 'Age', get: r => r.age}, {label: 'City', get: r => r.city}], rows)}><Download size={16}/>Export CSV</button>
    <button className="btn sm" onClick={() => setForm('new')}><Plus size={16}/>Add patient</button></Head><Err e={error}/>
    <PatBanner tab={st} count={rows.length} total={(items || []).filter(r => r.status !== 'DELETED').length}/>
    <div className="card"><div className="tools"><div className="field slim"><Search size={16}/><input placeholder="Search name, phone, city" value={q} onChange={e => setQ(e.target.value)}/></div><select value={st} onChange={e => setSt(e.target.value)}><option value="">All statuses</option><option>ACTIVE</option><option>SUSPENDED</option></select></div>
      <DataTable rows={rows} cols={cols} loading={items === null} onRow={r => setSel(r.id)} emptyText="No patients yet. They appear here when they sign up in the app." emptyArt={<Character k="family" height={280}/>}/></div>
    {cur && <Drawer title={str(cur.fullName)} sub={`${str(cur.city)} · ${str(cur.phone)}`} onClose={() => setSel(null)} footer={<>
      {cur.status === 'SUSPENDED' ? <button className="btn sm" onClick={() => setS(cur, 'ACTIVE')}><RotateCcw size={16}/>Unsuspend</button> : <button className="btn sm ghost red" onClick={() => setS(cur, 'SUSPENDED')}><Ban size={16}/>Suspend</button>}
      <button className="btn sm ghost" onClick={() => setForm(cur)}><Pencil size={16}/>Edit</button><button className="btn sm ghost red" onClick={() => setDlg({k: 'delete', r: cur})}><Trash2 size={16}/>Delete</button></>}>
      <div className="hero"><Avatar name={str(cur.fullName)} url={str(cur.avatarUrl)} size={96} fallback={familyAvatar('', str(cur.gender), num(cur.age))}/><Pill s={str(cur.status) || 'ACTIVE'}/><Character k={familyChar('', str(cur.gender), num(cur.age)) || 'family'} height={150} ambient={false}/></div>
      <div className="kvs"><KV k="Age" v={str(cur.age)}/><KV k="Gender" v={str(cur.gender)}/><KV k="City" v={str(cur.city)}/><KV k="Joined" v={fmt(cur.createdAt)}/></div>
      <h4>Medical notes (admin only)</h4><p>{str(cur.medicalNotes) || 'None'}</p>
      <h4>Family members</h4>{cur.familyMembers && typeof cur.familyMembers === 'object' ? <ul className="docs">{Object.values(cur.familyMembers as Record<string, Record<string, unknown>>).map((m, i) => <li key={i}><Avatar name={str(m.name)} size={30} fallback={familyAvatar(str(m.relation), str(m.gender), num(m.age))}/><span>{str(m.name)} · {str(m.relation)} · {str(m.age)} yrs</span></li>)}</ul> : <p className="muted">None added.</p>}
      <h4>Appointment history</h4>{hist(cur).length === 0 ? <p className="muted">No appointments.</p> : <ul className="docs">{hist(cur).sort((a, b) => str(b.date).localeCompare(str(a.date))).map(a => <li key={a.id}><CalendarCheck size={18}/><span>{str(a.date)} {str(a.slotTime)} · {str(a.professionalName)}</span><Pill s={str(a.status)}/></li>)}</ul>}</Drawer>}
    {form && <FormModal title={form === 'new' ? 'Add patient' : 'Edit patient'} fields={patFields} initial={form === 'new' ? {} : Object.fromEntries(patFields.map(f => [f.key, str(form[f.key])]))} onSave={async d => { const data = {...d, age: num(d.age)}; if (form === 'new') { await create('patients', {...data, status: 'ACTIVE'}); await log(`Patient added: ${d.fullName}`, 'patient'); } else { await patch('patients', form.id, data); await log(`Patient updated: ${d.fullName}`, 'patient'); } }} onClose={() => setForm(null)}/>}
    {dlg && <TypedConfirm title="Delete patient" word="DELETE" text={`${str(dlg.r.fullName)} will be removed. Appointment history is kept.`} onConfirm={async () => { await setS(dlg.r, 'DELETED', 'Deleted by admin'); setSel(null); }} onClose={() => setDlg(null)}/>}</div>;
}

/* ---------------- Appointments ---------------- */
export function Appointments({focus}: {focus: Focus}) {
  const {items, error} = useList('appointments'); const pros = useList('professionals').items || [], pats = useList('patients').items || [];
  const [q, setQ] = useState(''); const [st, setSt] = useState(''); const [pro, setPro] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [sel, setSel] = useState<string | null>(null); const [form, setForm] = useState(false); const [dlg, setDlg] = useState<Row | null>(null);
  useEffect(() => { if (focus) setSel(focus.id); }, [focus]);
  const rows = (items || []).filter(r => (!st || r.status === st) && (!pro || r.professionalId === pro) && (!from || str(r.date) >= from) && (!to || str(r.date) <= to) && [r.bookingId, r.patientName, r.professionalName].some(v => str(v).toLowerCase().includes(q.toLowerCase())));
  const cur = (items || []).find(x => x.id === sel);
  const setS = async (r: Row, s: string, reason = '') => { const h = Array.isArray(r.statusHistory) ? (r.statusHistory as object[]) : [];
    await patch('appointments', r.id, {status: s, ...(s === 'CANCELLED' ? {cancelReason: reason, cancelledBy: 'ADMIN'} : {}), statusHistory: [...h, {status: s, at: Date.now(), by: auth.currentUser?.email || '', reason}]});
    if (s === 'CANCELLED') await releaseSlots(r.id);
    for (const uid of [str(r.patientId), str(r.professionalId)].filter(Boolean)) await notify(uid, `Appointment ${s.toLowerCase()}`, `${str(r.bookingId)} on ${str(r.date)} ${str(r.slotTime)} is now ${s}.${reason ? ` Reason: ${reason}` : ''}`, `BOOKING_${s}`);
    const ev = s === 'CONFIRMED' ? 'booking-confirmed' : s === 'CANCELLED' ? 'booking-cancelled' : s === 'DECLINED' ? 'appointment-declined' : '';
    if (ev) await Promise.allSettled([emailNotify(ev, r.id, {recipientRole: 'patient', reason}), emailNotify(ev, r.id, {recipientRole: 'professional', reason})]);
    await log(`Appointment ${str(r.bookingId)} marked ${s}`, 'appointment'); };
  const cols: Col[] = [{key: 'b', label: 'Booking ID', sort: r => str(r.bookingId), render: r => <b className="mono">{str(r.bookingId) || r.id.slice(-6)}</b>}, {key: 'p', label: 'Patient', sort: r => str(r.patientName), render: r => str(r.patientName) || 'N/A'},
    {key: 'd', label: 'Professional', sort: r => str(r.professionalName), render: r => str(r.professionalName) || 'N/A'}, {key: 't', label: 'Date / Time', sort: r => `${str(r.date)} ${str(r.slotTime)}`, render: r => `${str(r.date)} ${str(r.slotTime)}`},
    {key: 'w', label: 'For whom', render: r => r.forWhom === 'FAMILY' ? `Family: ${str(r.familyName)}` : 'Self'}, {key: 'f', label: 'Fee', sort: r => num(r.feePKR), render: r => (r.feePKR ? `PKR ${num(r.feePKR)}` : 'On visit')}, {key: 's', label: 'Status', sort: r => str(r.status), render: r => <Pill s={str(r.status)}/>}];
  const fields: Field[] = [{key: 'patientId', label: 'Patient', type: 'select', req: true, options: pats.filter(p => p.status !== 'DELETED').map(p => ({v: p.id, l: `${str(p.fullName)} (${str(p.phone)})`}))}, {key: 'professionalId', label: 'Professional', type: 'select', req: true, options: pros.filter(p => p.status === 'APPROVED').map(p => ({v: p.id, l: `${str(p.fullName)} - ${str(p.specialty)}`}))},
    {key: 'date', label: 'Date', type: 'date', req: true}, {key: 'slotTime', label: 'Time (HH:mm)', req: true}, {key: 'forWhom', label: 'For whom', type: 'select', options: ['SELF', 'FAMILY'], req: true}, {key: 'familyName', label: 'Family member name'}, {key: 'notes', label: 'Notes', type: 'textarea'}];
  return <div className="page"><Head t="Appointments" s="All bookings across patients and professionals.">
    <button className="btn sm ghost" onClick={() => exportCsv('appointments', [{label: 'Booking ID', get: r => r.bookingId}, {label: 'Patient', get: r => r.patientName}, {label: 'Professional', get: r => r.professionalName}, {label: 'Date', get: r => r.date}, {label: 'Time', get: r => r.slotTime}, {label: 'Status', get: r => r.status}, {label: 'Fee', get: r => r.feePKR}], rows)}><Download size={16}/>Export CSV</button>
    <button className="btn sm" onClick={() => setForm(true)}><Plus size={16}/>New appointment</button></Head><Err e={error}/>
    <div className="card"><div className="tools"><div className="field slim"><Search size={16}/><input placeholder="Booking ID, patient or professional" value={q} onChange={e => setQ(e.target.value)}/></div>
      <select value={st} onChange={e => setSt(e.target.value)}><option value="">All statuses</option>{['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'DECLINED'].map(s => <option key={s}>{s}</option>)}</select>
      <select value={pro} onChange={e => setPro(e.target.value)}><option value="">All professionals</option>{pros.filter(p => p.status === 'APPROVED').map(p => <option key={p.id} value={p.id}>{str(p.fullName)}</option>)}</select>
      <input type="date" value={from} onChange={e => setFrom(e.target.value)} aria-label="From date"/><input type="date" value={to} onChange={e => setTo(e.target.value)} aria-label="To date"/></div>
      <DataTable rows={rows} cols={cols} loading={items === null} onRow={r => setSel(r.id)} emptyText="No appointments match. Bookings made in the app appear here live." emptyArt={<Character k="father-app" height={270}/>}/></div>
    {cur && <Drawer title={str(cur.bookingId) || 'Appointment'} sub={`${str(cur.date)} · ${str(cur.slotTime)}`} onClose={() => setSel(null)} footer={<>
      {cur.status === 'PENDING' && <button className="btn sm" onClick={() => setS(cur, 'CONFIRMED')}><Check size={16}/>Confirm</button>}{cur.status === 'CONFIRMED' && <button className="btn sm" onClick={() => setS(cur, 'COMPLETED')}><Check size={16}/>Mark completed</button>}
      {['PENDING', 'CONFIRMED'].includes(str(cur.status)) && <button className="btn sm ghost red" onClick={() => setDlg(cur)}><X size={16}/>Cancel appointment</button>}<button className="btn sm ghost red" onClick={async () => { if (confirm('Delete this appointment record permanently?')) { await releaseSlots(cur.id); await del('appointments', cur.id); await log(`Appointment ${str(cur.bookingId)} deleted`, 'appointment'); setSel(null); } }}><Trash2 size={16}/>Delete</button></>}>
      <div className="hero"><Pill s={str(cur.status)}/>{!!cur.proUnavailable && <span className="pill warn"><i/>Professional unavailable</span>}</div>
      <div className="kvs"><KV k="Patient" v={str(cur.patientName)}/><KV k="Professional" v={str(cur.professionalName)}/><KV k="Specialty" v={str(cur.specialty)}/><KV k="For whom" v={cur.forWhom === 'FAMILY' ? `Family: ${str(cur.familyName)}` : 'Self'}/><KV k="Fee" v={cur.feePKR ? `PKR ${num(cur.feePKR)}` : 'On visit'}/><KV k="Created" v={fmt(cur.createdAt)}/></div>
      {!!cur.notes && <><h4>Notes</h4><p>{str(cur.notes)}</p></>}{!!cur.cancelReason && <><h4>Cancel reason</h4><p>{str(cur.cancelReason)}</p></>}
      {!!cur.rating && typeof cur.rating === 'object' && <><h4>Rating</h4><p className="rate"><Star size={16}/>{num((cur.rating as Record<string, unknown>).stars)} / 5 {str((cur.rating as Record<string, unknown>).comment)}</p></>}
      <h4>Timeline</h4><ol className="timeline">{(Array.isArray(cur.statusHistory) ? (cur.statusHistory as Record<string, unknown>[]) : [{status: str(cur.status), at: cur.createdAt, by: ''} as Record<string, unknown>]).map((h, i) => <li key={i}><i/><div><b>{str(h.status)}</b><small>{fmt(h.at)} {str(h.by) && `· ${str(h.by)}`}</small>{!!h.reason && <p>{str(h.reason)}</p>}</div></li>)}</ol></Drawer>}
    {dlg && <ReasonDialog title="Cancel appointment" label="Reason" options={['Professional unavailable', 'Patient request', 'Duplicate booking', 'Other']} confirmText="Cancel appointment" danger onConfirm={x => setS(dlg, 'CANCELLED', x)} onClose={() => setDlg(null)}/>}
    {form && <FormModal title="New appointment" fields={fields} initial={{forWhom: 'SELF'}} onClose={() => setForm(false)} onSave={async d => {
      const p = pats.find(x => x.id === d.patientId)!, pr = pros.find(x => x.id === d.professionalId)!;
      if ((items || []).some(a => a.professionalId === d.professionalId && a.date === d.date && a.slotTime === d.slotTime && ['PENDING', 'CONFIRMED'].includes(str(a.status)))) throw new Error('That slot is already booked for this professional.');
      const id = await create('appointments', {bookingId: bookingId(), patientId: p.id, patientName: p.fullName, patientAge: p.age || null, professionalId: pr.id, professionalName: pr.fullName, specialty: pr.specialty || '', forWhom: d.forWhom, familyName: d.familyName || '', date: d.date, slotTime: d.slotTime, notes: d.notes || '', status: 'PENDING', feePKR: pr.feePKR || null, proUnavailable: false, statusHistory: [{status: 'PENDING', at: Date.now(), by: auth.currentUser?.email || ''}]});
      await notify(pr.id, 'New booking request', `${str(p.fullName)} on ${d.date} ${d.slotTime}`, 'NEW_REQUEST'); await log(`Appointment created for ${str(p.fullName)} with ${str(pr.fullName)}`, 'appointment'); setSel(id); }}/>}</div>;
}

/* ---------------- Media ---------------- */
export function Media() {
  const {items, error} = useList('media'); const [pct, setPct] = useState<number | null>(null); const [msg, setMsg] = useState(''); const [f, setF] = useState('');
  async function up(file: File) { setMsg(''); try { const u = await uploadFile(file, setPct); await create('media', {name: file.name, ...u, at: Date.now()}); await log(`Uploaded ${file.name}`, 'media'); } catch (e) { setMsg((e as Error).message); } setPct(null); }
  const list = (items || []).filter(m => !f || m.type === f).sort((a, b) => num(b.at) - num(a.at));
  return <div className="page"><Head t="Media Library" s="Images, video, PDF and other files hosted on Cloudinary."><select value={f} onChange={e => setF(e.target.value)}><option value="">All types</option><option value="image">Images</option><option value="video">Video</option><option value="raw">Documents</option></select>
    <label className="btn sm"><Upload size={16}/>Upload file<input hidden type="file" onChange={e => { const x = e.target.files?.[0]; if (x) up(x); e.target.value = ''; }}/></label></Head>
    {pct !== null && <div className="progress"><div style={{width: `${pct}%`}}/><small>{pct}%</small></div>}{msg && <div className="alert">{msg}</div>}<Err e={error}/>
    {list.length === 0 && items !== null ? <div className="card"><Empty text="No files yet. Upload your first file." art={<Character k="grandfather-secure" height={250}/>}/></div> : <div className="media">{list.map((m, i) => <div className="card mcard" key={m.id} style={{animationDelay: `${Math.min(i, 8) * 40}ms`}}>
      <div className="thumb">{m.type === 'image' ? <img src={str(m.url).replace('/upload/', '/upload/f_auto,q_auto,w_400/')} alt={str(m.name)} loading="lazy"/> : m.type === 'video' ? <Film size={32}/> : <FileText size={32}/>}</div>
      <b title={str(m.name)}>{str(m.name)}</b><small>{str(m.type)}{m.format ? ` · ${str(m.format)}` : ''} · {(num(m.bytes) / 1024).toFixed(0)} KB</small>
      <div className="row l"><a className="icon-btn" href={str(m.url)} target="_blank" rel="noreferrer" title="Open"><Link2 size={16}/></a><button className="icon-btn" title="Copy link" onClick={() => navigator.clipboard.writeText(str(m.url))}><Check size={16}/></button><button className="icon-btn bad" title="Remove from library" onClick={async () => { await del('media', m.id); await log(`Removed ${str(m.name)} from library`, 'media'); }}><Trash2 size={16}/></button></div></div>)}</div>}</div>;
}

/* ---------------- Activity ---------------- */
export function Activity() {
  const {items, error} = useList('auditLogs'); const [t, setT] = useState(''); const [q, setQ] = useState('');
  const action = (r: Row) => str(r.summary || r.text || r.action);
  const actor = (r: Row) => str(r.actorEmail || r.by) || 'system';
  const when = (r: Row) => r.at || r.createdAt;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rows = (items || []).filter(a => {
    const d = fmtD(when(a));
    return (!t || a.type === t) && (!from || d >= from) && (!to || d <= to) && [action(a), actor(a), str(a.targetId), str(a.targetType)].some(v => v.toLowerCase().includes(q.toLowerCase()));
  }).sort((a, b) => num(when(b)) - num(when(a)));
  const cols: Col[] = [{key: 'at', label: 'Time', sort: r => num(when(r)), render: r => fmt(when(r))}, {key: 'by', label: 'Actor', sort: r => actor(r), render: r => actor(r)}, {key: 'type', label: 'Type', sort: r => str(r.type), render: r => <span className="pill teal">{str(r.type) || 'system'}</span>}, {key: 'target', label: 'Target', render: r => str(r.targetType) ? <span>{str(r.targetType)}{str(r.targetId) ? <small className="muted"> · {str(r.targetId).slice(0, 8)}</small> : ''}</span> : <span className="muted">—</span>}, {key: 'text', label: 'Action', render: r => action(r)}];
  return <div className="page"><Head t="Activity Log" s="Every admin and server action, newest first. Read-only audit trail."><button className="btn sm ghost" onClick={() => exportCsv('activity', [{label: 'Time', get: r => fmt(when(r))}, {label: 'Actor', get: r => actor(r)}, {label: 'Type', get: r => r.type}, {label: 'Target', get: r => `${str(r.targetType)} ${str(r.targetId)}`.trim()}, {label: 'Action', get: r => action(r)}], rows)}><Download size={16}/>Export CSV</button></Head><Err e={error}/>
    <div className="card"><div className="tools"><div className="field slim"><Search size={16}/><input placeholder="Search actions, actors, targets" value={q} onChange={e => setQ(e.target.value)}/></div><select value={t} onChange={e => setT(e.target.value)}><option value="">All types</option>{['professional', 'patient', 'appointment', 'media', 'settings', 'notification', 'otp', 'system'].map(x => <option key={x}>{x}</option>)}</select><input type="date" value={from} onChange={e => setFrom(e.target.value)}/><input type="date" value={to} onChange={e => setTo(e.target.value)}/></div>
      <DataTable rows={rows} cols={cols} loading={items === null} emptyText="No activity recorded yet."/></div></div>;
}

/* ---------------- Settings ---------------- */
export function Settings() {
  const app = useObject('settings/app'); const [f, setF] = useState<Record<string, string>>({}); const [saved, setSaved] = useState(''); const [pw, setPw] = useState({cur: '', n: '', c: ''}); const [pm, setPm] = useState<{ok: boolean; t: string} | null>(null);
  const [phase, setPhase] = useState<Record<string, PhaseResult>>(getPhaseResults()); const [running, setRunning] = useState<string>('');
  useEffect(() => { if (app) setF(Object.fromEntries(Object.entries(app).map(([k, v]) => [k, str(v)]))); }, [app]);
  async function saveApp(e: FormEvent) { e.preventDefault(); const {emergencyNumber = '', disclaimerEn = '', disclaimerUr = '', maintenanceMessage = ''} = f; await put('settings/app', {emergencyNumber, disclaimerEn, disclaimerUr, disclaimer: {en: disclaimerEn, ur: disclaimerUr}, maintenanceMessage, updatedAt: Date.now()}); await log('App settings updated', 'settings'); setSaved('Saved'); setTimeout(() => setSaved(''), 2000); }
  async function changePw(e: FormEvent) { e.preventDefault(); setPm(null);
    if (pw.n.length < 8 || !/\d/.test(pw.n)) return setPm({ok: false, t: 'New password needs at least 8 characters and one number.'}); if (pw.n !== pw.c) return setPm({ok: false, t: 'Passwords do not match.'});
    try { const u = auth.currentUser!; await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, pw.cur)); await updatePassword(u, pw.n); await log('Admin password changed', 'settings'); setPm({ok: true, t: 'Password updated.'}); setPw({cur: '', n: '', c: ''}); } catch { setPm({ok: false, t: 'Current password is incorrect, or sign in again and retry.'}); } }
  const conn = [['Firebase Authentication', firebaseReady], ['Firestore (primary data)', firestoreReady], ['Realtime Database (live mirror)', firebaseReady], ['Cloudinary cloud name', !!CLOUD.name]] as [string, boolean][];
  async function checkPhase(name: PhaseName) { setRunning(name); const result = await runPhaseCheck(name); setPhase(getPhaseResults()); setRunning(''); return result; }
  return <div className="page"><Head t="Settings" s="Account, app content and connections."/>
    <div className="two2"><div className="card"><div className="cardchar"><Character k="grandfather-secure" height={150} ambient={false}/></div><h3>Admin account</h3><div className="kvs one"><KV k="Email" v={auth.currentUser?.email}/><KV k="Allowed admin" v={ADMIN_EMAIL}/></div>
      <form className="grid1" onSubmit={changePw}><h4>Change password</h4><label>Current password<input type="password" value={pw.cur} onChange={e => setPw({...pw, cur: e.target.value})} required/></label><label>New password<input type="password" value={pw.n} onChange={e => setPw({...pw, n: e.target.value})} required/></label><label>Confirm new password<input type="password" value={pw.c} onChange={e => setPw({...pw, c: e.target.value})} required/></label>
        {pm && <div className={pm.ok ? 'alert okbox' : 'alert'}>{pm.t}</div>}<button className="btn">Update password</button></form></div>
    <div className="card"><h3>App content</h3><form className="grid1" onSubmit={saveApp}><label>Emergency number<input value={f.emergencyNumber || ''} onChange={e => setF({...f, emergencyNumber: e.target.value})} placeholder="1122"/></label>
      <label>Disclaimer (English)<textarea rows={3} value={f.disclaimerEn || ''} onChange={e => setF({...f, disclaimerEn: e.target.value})}/></label><label>Disclaimer (Urdu)<textarea rows={3} dir="rtl" value={f.disclaimerUr || ''} onChange={e => setF({...f, disclaimerUr: e.target.value})}/></label>
      <label>Maintenance message (optional)<input value={f.maintenanceMessage || ''} onChange={e => setF({...f, maintenanceMessage: e.target.value})}/></label><div className="row l"><button className="btn">Save settings</button>{saved && <span className="pill ok"><i/>{saved}</span>}</div></form></div></div>
    <div className="card phase-card" style={{marginTop: 16}}><div className="chead"><div><h3>Phase health checks</h3><p className="muted">Run real checks from this signed-in admin session. A not-verified result is never presented as a pass.</p></div><span className="pill teal"><i/>Live</span></div>{(['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Phase 5'] as const).map(name => { const r = phase[name]; return <div className="phase-row" key={name}><div className="phase-title"><span className={`phase-dot ${r.state.toLowerCase().replace(' ', '-')}`}/><div><b>{name}</b><small>{r.message}</small>{r.detail && <small>{r.detail}</small>}</div></div><div className="row nm"><Pill s={r.state}/><button className="btn sm ghost" disabled={!!running} onClick={() => checkPhase(name)}>{running === name ? <span className="spin"/> : 'Run check'}</button></div></div>; })}</div>
    <div className="card" style={{marginTop: 16}}><h3>Connections</h3>{conn.map(([k, ok]) => <div className="srow" key={k}><span>{k}</span><Pill s={ok ? 'APPROVED' : 'REJECTED'}/><b>{ok ? 'Configured' : 'Missing. Add in environment variables'}</b></div>)}</div></div>;
}
