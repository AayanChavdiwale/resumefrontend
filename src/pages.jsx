import { useEffect, useState } from 'react'
import { api } from './api/api'

function useData(path) {
  const [s, set] = useState({ data: null, error: '' })
  const [n, setN] = useState(0)
  useEffect(() => { api(path).then(r => set({ data: r.data, error: '' }), e => set({ data: null, error: e.message })) }, [path, n])
  return { ...s, reload: () => setN(x => x + 1) }
}
const State = ({ q, empty }) => q.error ? <p className="msg bad">{q.error}</p> : !q.data ? <p>Loading…</p> : !q.data.length && <p className="msg">{empty}</p>
const Tags = ({ list }) => <div className="tags">{list.map(s => <span key={s}>{s}</span>)}</div>
const Job = ({ job, children }) => <article className="card"><h3>{job.title}</h3><p>{job.description}</p><Tags list={job.skills.split(',').map(s => s.trim()).filter(Boolean)} />{children}</article>

export function Auth({ register, onLogin }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    const body = Object.fromEntries(new FormData(e.target))
    try { if (register) await api('/register', body); onLogin(await api('/login', body)) }
    catch (x) { setError(x.message); setBusy(false) }
  }
  return <form className="card narrow" onSubmit={submit}>
    <h1>{register ? 'Create account' : 'Log in'}</h1>
    <label>Username<input name="username" required minLength="3" maxLength="100" autoComplete="username" /></label>
    <label>Password<input name="password" type="password" required minLength={register ? 6 : 1} maxLength="72" autoComplete={register ? 'new-password' : 'current-password'} /></label>
    {error && <p className="msg bad">{error}</p>}
    <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    <a href={register ? '#login' : '#register'}>{register ? 'I already have an account' : 'Create a new account'}</a>
  </form>
}

export function Jobs({ admin }) {
  const q = useData('/jobs'), [msg, setMsg] = useState(''), [find, setFind] = useState('')
  async function add(e) {
    e.preventDefault(); const form = e.target
    try { await api('/jobs', Object.fromEntries(new FormData(form))); form.reset(); setMsg('Job added'); q.reload() } catch (x) { setMsg(x.message) }
  }
  async function remove(id) {
    try { await api(`/jobs/${id}`, null, 'DELETE'); setMsg('Job deleted'); q.reload() } catch (x) { setMsg(x.message) }
  }
  const list = (q.data || []).filter(j => `${j.title} ${j.skills}`.toLowerCase().includes(find.toLowerCase()))
  return <>
    <h1>{admin ? 'Manage jobs' : 'All jobs'}</h1>
    {admin && <form className="card" onSubmit={add}>
      <label>Title<input name="title" required maxLength="100" /></label>
      <label>Description<textarea name="description" rows="3" required /></label>
      <label>Skills, separated by commas<input name="skills" required placeholder="Python, React, MySQL" /></label>
      <button>Add job</button></form>}
    {msg && <p className="msg" role="status">{msg}</p>}
    <input aria-label="Search jobs" placeholder="Search by title or skill" value={find} onChange={e => setFind(e.target.value)} />
    <State q={q} empty="No jobs have been posted yet." />
    <div className="grid">{list.map(j => <Job key={j.id} job={j}>{admin && <button className="danger" onClick={() => confirm(`Delete ${j.title}?`) && remove(j.id)}>Delete job</button>}</Job>)}</div>
  </>
}

export function Matches() {
  const resumes = useData('/resumes')
  const [list, setList] = useState(null), [msg, setMsg] = useState(''), [busy, setBusy] = useState('')
  async function upload(e) {
    e.preventDefault(); const form = e.target; setBusy('up'); setMsg(''); setList(null)
    try { const r = await api('/upload-resume', new FormData(form)); setMsg(r.message); form.reset(); resumes.reload() } catch (x) { setMsg(x.message) }
    setBusy('')
  }
  async function match() {
    setBusy('match'); setMsg('')
    try { setList(await api(`/match/${resumes.data[0].id}`)) } catch (x) { setMsg(x.message) }
    setBusy('')
  }
  const latest = resumes.data?.[0]
  return <>
    <h1>My matches</h1>
    <form className="card" onSubmit={upload}>
      <label>Resume (PDF, up to 5 MB)<input type="file" name="file" accept=".pdf" required /></label>
      <button disabled={!!busy}>{busy === 'up' ? 'Uploading…' : 'Upload resume'}</button></form>
    {msg && <p className="msg" role="status">{msg}</p>}
    <State q={resumes} empty="Upload a resume to see matching jobs." />
    {latest && <><p>Latest resume: <b>{latest.name}</b></p><button onClick={match} disabled={!!busy}>{busy === 'match' ? 'Matching…' : 'Find matching jobs'}</button></>}
    {list && !list.length && <p className="msg">No jobs to match yet.</p>}
    <div className="grid">{list?.map(m => <article className="card" key={m.job_id}>
      <h3>{m.title}</h3><b>{m.score}% match</b><progress max="100" value={Math.max(0, m.score)} />
      <small>Skills {m.skill_score}%, meaning {m.semantic_score}%</small><Tags list={m.matched_skills} /><p>{m.description}</p></article>)}</div>
  </>
}

export function Dashboard() {
  const jobs = useData('/jobs'), users = useData('/users')
  const seekers = users.data?.filter(u => u.role !== 'ADMIN')
  return <>
    <h1>Dashboard</h1>
    <div className="grid"><div className="card"><h2>{jobs.data?.length ?? '…'}</h2>Jobs posted</div><div className="card"><h2>{seekers?.length ?? '…'}</h2>Job seekers</div></div>
    <h2>Job seekers</h2>
    <State q={users} empty="No job seekers yet." />
    {seekers?.length === 0 && <p className="msg">No job seekers yet.</p>}
    {seekers?.length > 0 && <ul className="card">{seekers.map(u => <li key={u.username}>{u.username}</li>)}</ul>}
  </>
}
