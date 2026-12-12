import {useMemo, useState} from 'react';
import {Activity, CheckCircle2, Database, KeyRound, Mail, MessageCircle, RefreshCw, Server, ShieldCheck, UploadCloud, XCircle} from 'lucide-react';
import {auth, CLOUD, firebaseReady, firestoreReady} from './firebase';
import {log, Pill, TypedConfirm} from './lib';

type Service = {name: string; detail: string; ready: boolean; icon: typeof Server};
async function api(path: string, method = 'GET', body?: unknown) { const token = await auth.currentUser?.getIdToken(); const r = await fetch(path, {method, headers: {'Content-Type': 'application/json', ...(token ? {Authorization: `Bearer ${token}`} : {})}, ...(body ? {body: JSON.stringify(body)} : {})}); const data = await r.json(); if (!r.ok) throw new Error(data.error || 'API request failed.'); return data; }

export function Integrations() {
  const [health, setHealth] = useState<'idle' | 'running' | 'pass' | 'error'>('idle'); const [message, setMessage] = useState(''); const [reset, setReset] = useState(false); const [boot, setBoot] = useState(false);
  const services: Service[] = useMemo(() => [
    {name: 'Firebase Authentication', detail: firebaseReady ? 'Client configuration found' : 'Add Firebase web values', ready: firebaseReady, icon: ShieldCheck},
    {name: 'Realtime Database', detail: firebaseReady ? 'Client endpoint configured' : 'Not configured', ready: firebaseReady, icon: Database},
    {name: 'Firestore', detail: firestoreReady ? 'Typed client configured; live rules check via Phase 2 runner' : 'Project configuration missing', ready: firestoreReady, icon: Database},
    {name: 'Cloudinary', detail: CLOUD.name && CLOUD.preset ? `Cloud ${CLOUD.name} · unsigned upload` : 'Cloud name / preset missing', ready: Boolean(CLOUD.name && CLOUD.preset), icon: UploadCloud},
    {name: 'Vercel server API', detail: 'Health, bootstrap, status and review endpoints are deployed', ready: true, icon: Server},
    {name: 'EmailJS', detail: 'Server notification adapter not configured', ready: false, icon: Mail},
    {name: 'WhatsApp OTP', detail: 'Provider credentials are not configured in this repository', ready: false, icon: MessageCircle},
  ], []);
  async function runHealth() { setHealth('running'); setMessage(''); try { const r = await api('/api/health'); setHealth(r.ok ? 'pass' : 'error'); setMessage(`API healthy · Firebase Admin ${r.firebaseAdminConfigured ? 'configured' : 'not configured'}`); await log('Phase 3 API health checked', 'settings'); } catch (e) { setHealth('error'); setMessage((e as Error).message); } }
  async function bootstrap() { setBoot(true); setMessage(''); try { const r = await api('/api/bootstrap', 'POST'); setMessage(r.demoRemoved ? 'Production bootstrap completed; demo settings removed.' : 'Bootstrap completed.'); await log('Production bootstrap executed', 'settings'); } catch (e) { setMessage((e as Error).message); } setBoot(false); }
  return <div className="page">
    <div className="phead"><div><h1>Integrations & Setup</h1><p className="muted">Production service connections and protected Phase 3 operations. Demo OTP and demo phone controls have been removed.</p></div><div className="row nm"><button className="btn sm ghost" onClick={runHealth} disabled={health === 'running'}><RefreshCw size={16}/>{health === 'running' ? 'Checking…' : 'Run API health'}</button><button className="btn sm" onClick={bootstrap} disabled={boot}><CheckCircle2 size={16}/>{boot ? 'Bootstrapping…' : 'Run production bootstrap'}</button></div></div>
    <div className="intro"><span className="iicon"><KeyRound size={20}/></span><div><b>Production boundary</b><p>Only real authenticated users and server-verified actions are accepted. Demo numbers, demo OTP and fake seed data are not supported.</p>{message && <small className={health === 'error' ? 'badtext' : 'oktext'}>{message}</small>}</div></div>
    <div className="two2"><div className="card"><div className="chead"><h3>Service connections</h3><span className="pill grey"><i/>Live check</span></div><div className="service-list">{services.map(s => <div className="srow" key={s.name}><s.icon size={20}/><div><b>{s.name}</b><small>{s.detail}</small></div><Pill s={s.ready ? 'APPROVED' : 'REJECTED'}/></div>)}</div></div>
      <div className="card"><h3>Phase 3 operations</h3><div className="health-grid"><div className="health-item"><Activity size={18}/><div><b>API health</b><small>Public route confirms Vercel function readiness.</small></div><strong>{health === 'pass' ? 'PASS' : health === 'error' ? 'ERROR' : 'NOT RUN'}</strong></div><div className="health-item"><CheckCircle2 size={18}/><div><b>Bootstrap</b><small>Removes legacy demo keys and writes production settings idempotently.</small></div><strong>PROTECTED</strong></div><div className="health-item"><XCircle size={18}/><div><b>Reset</b><small>Disabled unless server-side destructive actions are explicitly enabled.</small></div><strong>LOCKED</strong></div></div></div></div>
    <div className="card danger-card" style={{marginTop: 16}}><div className="chead"><div><h3>Destructive reset</h3><p className="muted">No demo reset is available. Any reset must be explicitly enabled server-side and limited to named collections.</p></div><button className="btn sm ghost red" onClick={() => setReset(true)}><Activity size={16}/>Review reset</button></div></div>
    {reset && <TypedConfirm title="Protected reset" word="RESET" text="This operation is locked by default in production. No records will be deleted unless the server explicitly enables destructive actions." onConfirm={async () => { await log('Protected reset review opened; no delete executed', 'settings'); }} onClose={() => setReset(false)}/>} 
  </div>;
}
