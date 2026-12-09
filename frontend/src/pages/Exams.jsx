import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';
const toSql = (v) => v.replace('T', ' ') + ':00';

export default function Exams() {
  const { user } = useAuth(); const nav = useNavigate(); const admin = user.role === 'admin';
  const [list, setList] = useState([]); const [err, setErr] = useState('');
  const [f, setF] = useState({ title: '', description: '', duration_min: 30, question_count: 10, start_at: '', end_at: '' });
  const load = () => api.get('/exams').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const create = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.post('/exams', { ...f, duration_min: +f.duration_min, question_count: +f.question_count, start_at: toSql(f.start_at), end_at: toSql(f.end_at) }); load(); }
    catch (x) { setErr(x.message); }
  };
  const del = async (id) => { if (confirm('Delete exam and all its attempts?')) { await api.delete(`/exams/${id}`); load(); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<div className="space-y-4"><h1 className="text-xl font-semibold">Exams</h1>
    {admin && <form onSubmit={create} className="card grid gap-2 sm:grid-cols-2">
      <input className="input sm:col-span-2" placeholder="Exam title" value={f.title} onChange={set('title')} required />
      <input className="input sm:col-span-2" placeholder="Description (optional)" value={f.description} onChange={set('description')} />
      <label className="text-sm">Opens<input type="datetime-local" className="input" value={f.start_at} onChange={set('start_at')} required /></label>
      <label className="text-sm">Closes<input type="datetime-local" className="input" value={f.end_at} onChange={set('end_at')} required /></label>
      <label className="text-sm">Duration (minutes)<input type="number" min="1" className="input" value={f.duration_min} onChange={set('duration_min')} /></label>
      <label className="text-sm">Random questions<input type="number" min="1" max="100" className="input" value={f.question_count} onChange={set('question_count')} /></label>
      {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}<button className="btn sm:col-span-2">Schedule exam</button></form>}
    {list.length === 0 && <p className="text-sm text-slate-500">No exams scheduled yet.</p>}
    {list.map((e) => { const done = !!e.submitted_at; return (
      <div key={e.id} className="card flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-medium">{e.title}</p><p className="text-sm text-slate-500">{e.start_at.slice(0, 16)} → {e.end_at.slice(0, 16)} · {e.duration_min} min · {e.question_count} questions</p>
          {admin && <p className="text-xs text-slate-500">{e.submissions} submissions</p>}</div>
        {admin ? <button className="btn-ghost" onClick={() => del(e.id)}>Delete</button>
          : done ? <b className="text-emerald-700">Score {e.score}/{e.total}</b> : <button className="btn" onClick={() => nav(`/exam/${e.id}`)}>{e.attempt_id ? 'Resume' : 'Start'}</button>}
      </div>); })}</div>);
}
