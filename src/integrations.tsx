import {useMemo, useState} from 'react';
import {Activity, AlertTriangle, CheckCircle2, Database, KeyRound, Layers, Mail, MessageCircle, Play, RefreshCw, Server, ShieldCheck, Trash2, UploadCloud, XCircle} from 'lucide-react';
import {auth, CLOUD, firebaseReady, firestoreReady} from './firebase';
import {log, Pill, TypedConfirm} from './lib';

type Check = {ok: boolean; detail: string};
type HealthResult = {ok: boolean; ready: boolean; firebaseAdminConfigured: boolean; checks?: Record<string, Check>; collections?: string[]; latencyMs?: number};
type Step = {id: string; label: string; status: 'PASS' | 'SKIPPED' | 'ERROR'; detail: string; count?: number};
type ProvisionResult = {
  ok: boolean; runId: string; mode: 'initialize' | 'reset-demo'; startedAt: string; finishedAt: string;
  admin: {uid: string; email: string; created: boolean; claimSet: boolean};
  demo: {firestoreDeleted: number; rtdbDeleted: number; settingsFieldsRemoved: string[]; legacyDeleted: number};
  stats?: Record<string, unknown>;
  steps: Step[];
};
type Service = {name: string; detail: string; ready: boolean; optional?: boolean; icon: typeof Server};

async function api(path: string, method = 'GET', body?: unknown) {
  const token = await auth.currentUser?.getIdToken();
  const r = await fetch(path, {method, headers: {'Content-Type': 'application/json', ...(token ? {Authorization: `Bearer ${token}`} : {})}, ...(body ? {body: JSON.stringify(body)} : {})});
  const data = await r.json().catch(() => ({}));
  if (!r.ok && r.status !== 207) throw new Error(data.error || 'API request failed.');
  return data;
}

export function Integrations() {
  const [health, setHealth] = useState<{state: 'idle' | 'running' | 'pass' | 'error'; data?: HealthResult; message?: string}>({state: 'idle'});
  const [provision, setProvision] = useState<{state: 'idle' | 'running' | 'done' | 'error'; data?: ProvisionResult; message?: string}>({state: 'idle'});
  const [resetOpen, setResetOpen] = useState(false);

  const services: Service[] = useMemo(() => {
    const c = health.data?.checks || {};
    return [
      {name: 'Firebase Authentication', detail: c.auth?.detail || (firebaseReady ? 'Client configuration found; run health to verify Admin access.' : 'Add Firebase web values'), ready: c.auth?.ok ?? firebaseReady, icon: ShieldCheck},
      {name: 'Firestore', detail: c.firestore?.detail || (firestoreReady ? 'Client configured; run Phase 3 setup to create collections.' : 'Project configuration missing'), ready: c.firestore?.ok ?? false, icon: Database},
      {name: 'Realtime Database', detail: c.rtdb?.detail || (firebaseReady ? 'Client endpoint configured; run Phase 3 setup to write metadata.' : 'Not configured'), ready: c.rtdb?.ok ?? false, icon: Database},
      {name: 'Admin claim role=admin', detail: c.adminClaim?.detail || 'Verified by Phase 3 setup.', ready: c.adminClaim?.ok ?? false, icon: KeyRound},
      {name: 'Cloudinary', detail: c.cloudinary?.detail || (CLOUD.name && CLOUD.preset ? `Cloud ${CLOUD.name} · unsigned upload` : 'Cloud name / preset missing'), ready: c.cloudinary?.ok ?? Boolean(CLOUD.name && CLOUD.preset), icon: UploadCloud},
      {name: 'Vercel server API', detail: health.data ? `Healthy · ${health.data.latencyMs ?? 0} ms` : 'Health, provision and protected endpoints are deployed', ready: health.state === 'pass', icon: Server},
      {name: 'EmailJS', detail: c.emailjs?.detail || 'Optional notification adapter; add server secrets when ready.', ready: c.emailjs?.ok ?? false, optional: true, icon: Mail},
      {name: 'WhatsApp OTP', detail: c.whatsapp?.detail || 'Optional OTP provider; add server secrets when ready.', ready: c.whatsapp?.ok ?? false, optional: true, icon: MessageCircle},
    ];
  }, [health]);

  async function runHealth() {
    setHealth({state: 'running'});
    try {
      const data = await api('/api/health') as HealthResult;
      const pass = Boolean(data.ok && data.firebaseAdminConfigured);
      setHealth({state: pass ? 'pass' : 'error', data, message: pass ? `API healthy · ${data.ready ? 'setup complete' : 'setup pending'}` : 'Firebase Admin is not configured.'});
      await log('Phase 3 API health checked', 'settings');
    } catch (e) {
      setHealth({state: 'error', message: (e as Error).message});
    }
  }

  async function runProvision(mode: 'initialize' | 'reset-demo') {
    setProvision({state: 'running'});
    try {
      const body = mode === 'reset-demo' ? {mode, confirm: 'RESET DEMO'} : {mode: 'initialize'};
      const data = await api('/api/provision', 'POST', body) as ProvisionResult;
      setProvision({state: 'done', data, message: data.ok ? (mode === 'reset-demo' ? 'Setup completed and legacy demo data was removed.' : 'Phase 3 setup completed.') : 'Setup finished with errors. Review the steps below.'});
      await log(mode === 'reset-demo' ? 'Phase 3 setup + legacy demo cleanup executed' : 'Phase 3 system initialization executed', 'settings');
      await runHealth();
    } catch (e) {
      setProvision({state: 'error', message: (e as Error).message});
    }
  }

  const isRunning = provision.state === 'running';
  const result = provision.data;
  return <div className="page">
    <div className="phead"><div><h1>Setup &amp; Integrations</h1><p className="muted">Run the real Phase 3 initialization, verify services and manage protected operations.</p></div><div className="row nm">
      <button className="btn sm ghost" onClick={runHealth} disabled={health.state === 'running'}><RefreshCw size={16}/>{health.state === 'running' ? 'Checking…' : 'Run API health'}</button>
      <button className="btn sm" onClick={() => runProvision('initialize')} disabled={isRunning}>{isRunning ? <span className="spin"/> : <Play size={16}/>}Run Phase 3 setup</button>
    </div></div>

    <div className="intro"><span className="iicon"><KeyRound size={20}/></span><div><b>Production boundary</b><p>Phase 3 creates the real Auth admin claim, Firestore collection contracts, settings, config and RTDB metadata. It never seeds fake patients, professionals or appointments, and it is safe to run more than once.</p>
      {health.message && <small className={health.state === 'error' ? 'badtext' : 'oktext'}>{health.message}</small>}</div></div>

    <div className="card" style={{marginTop: 16}}>
      <div className="chead"><div><h3>Phase 3 · Initialize system</h3><p className="muted">One protected operation creates everything the apps and admin panel need before the first real record.</p></div><span className="pill teal"><i/>Safe to run twice</span></div>
      <div className="setup-grid">
        <div><CheckCircle2 size={18}/><b>Auth</b><small>Finds or creates the admin account and sets the role=admin custom claim.</small></div>
        <div><Layers size={18}/><b>Collections</b><small>Writes the schema contract for every Firestore collection, so they exist immediately.</small></div>
        <div><Database size={18}/><b>Configuration</b><small>Creates settings, integrations, cities, specialties and live counters.</small></div>
        <div><Server size={18}/><b>RTDB nodes</b><small>Writes settings, config, meta/setup and the first live activity event.</small></div>
        <div><ShieldCheck size={18}/><b>Cleanup</b><small>Deletes only records explicitly flagged as demo and removes legacy demo setting keys.</small></div>
        <div><Activity size={18}/><b>Audit</b><small>Records the run in auditLogs and recomputes dashboard counters from real data.</small></div>
      </div>
      <div className="row l" style={{marginTop: 16}}>
        <button className="btn" onClick={() => runProvision('initialize')} disabled={isRunning}>{isRunning ? <span className="spin"/> : <Play size={16}/>}Run Phase 3 setup now</button>
        {result && <span className={`pill ${result.ok ? 'ok' : 'bad'}`}><i/>{result.ok ? 'PASS' : 'CHECK ERRORS'}</span>}
      </div>
      {provision.message && <div className={provision.state === 'error' || (result && !result.ok) ? 'alert' : 'alert okbox'} style={{marginTop: 12}}>{provision.message}</div>}
      {result && <div className="setup-steps">{result.steps.map(s => <div className="setup-step" key={s.id}>
        <span className={`phase-dot ${s.status === 'PASS' ? 'pass' : s.status === 'ERROR' ? 'error' : 'idle'}`}/>
        <div><b>{s.label}</b><small>{s.detail}</small></div>
        <span className={`pill ${s.status === 'PASS' ? 'ok' : s.status === 'ERROR' ? 'bad' : 'grey'}`}><i/>{s.status}</span>
      </div>)}</div>}
      {result && <div className="setup-summary">
        <span><b>{result.admin.claimSet || result.admin.created ? 'Yes' : 'Already set'}</b><small>Admin claim</small></span>
        <span><b>{result.steps.find(s => s.id === 'firestore-collections')?.count ?? 0}</b><small>Collections prepared</small></span>
        <span><b>{result.demo.firestoreDeleted + result.demo.rtdbDeleted}</b><small>Flagged demo records removed</small></span>
        <span><b>{result.runId}</b><small>Run ID</small></span>
      </div>}
    </div>

    <div className="two2" style={{marginTop: 16}}>
      <div className="card"><div className="chead"><h3>Service connections</h3><span className="pill grey"><i/>Live check</span></div><div className="service-list">{services.map(s => <div className="srow" key={s.name}><s.icon size={20}/><div><b>{s.name}</b><small>{s.detail}</small></div>{s.optional && !s.ready ? <span className="pill grey"><i/>Optional</span> : <Pill s={s.ready ? 'APPROVED' : 'REJECTED'}/>}</div>)}</div></div>
      <div className="card"><h3>Phase 3 operations</h3><div className="health-grid">
        <div className="health-item"><Activity size={18}/><div><b>API health</b><small>Checks Auth Admin, Firestore, RTDB, the admin claim, Cloudinary and optional providers.</small></div><strong>{health.state === 'pass' ? 'PASS' : health.state === 'error' ? 'ERROR' : health.state === 'running' ? 'RUNNING' : 'NOT RUN'}</strong></div>
        <div className="health-item"><Layers size={18}/><div><b>Initialize system</b><small>Creates collections and all required configuration documents.</small></div><strong>{result?.ok ? 'PASS' : 'PROTECTED'}</strong></div>
        <div className="health-item"><XCircle size={18}/><div><b>Reset</b><small>Disabled unless server-side destructive actions are explicitly enabled.</small></div><strong>LOCKED</strong></div>
      </div></div>
    </div>

    <div className="card danger-card" style={{marginTop: 16}}><div className="chead"><div><h3>Legacy demo/test cleanup</h3><p className="muted">The old RTDB test rows are not part of production. This clears them and any record explicitly flagged as demo. Schema documents, settings and real configuration are preserved.</p>{result?.mode === 'reset-demo' && <small className={result.ok ? 'oktext' : 'badtext'}>{result.demo.legacyDeleted} legacy record(s) removed in this run.</small>}</div><button className="btn sm ghost red" onClick={() => setResetOpen(true)} disabled={isRunning}><Trash2 size={16}/>Clear legacy demo data</button></div></div>

    {resetOpen && <TypedConfirm title="Clear legacy demo/test data" word="RESET DEMO" text="This deletes the old RTDB professionals, patients, appointments, activity and media test rows, plus any document flagged as demo. Settings, config and real records are not deleted. A backup should exist before you continue." onConfirm={() => runProvision('reset-demo')} onClose={() => setResetOpen(false)}/>}
  </div>;
}
