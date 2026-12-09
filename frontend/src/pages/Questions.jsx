import { useCallback, useEffect, useState } from 'react';
import api from '../api';
const empty = { topic: 'General', text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'a' };

export default function Questions() {
  const [data, setData] = useState({ rows: [], pages: 1 }); const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const [f, setF] = useState(empty); const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/questions', { params: { page, search } }).then((r) => setData(r.data)), [page, search]);
  useEffect(() => { load(); }, [load]);
  const add = async (e) => { e.preventDefault(); setErr(''); try { await api.post('/questions', f); setF(empty); load(); } catch (x) { setErr(x.message); } };
  const del = async (id) => { if (confirm('Delete this question?')) { await api.delete(`/questions/${id}`); load(); } };
  return (<div className="space-y-4"><h1 className="text-xl font-semibold">Question bank ({data.total ?? 0})</h1>
    <form onSubmit={add} className="card grid gap-2 sm:grid-cols-2">
      <input className="input sm:col-span-2" placeholder="Question" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} required />
      {['a', 'b', 'c', 'd'].map((k) => <input key={k} className="input" placeholder={`Option ${k.toUpperCase()}`} value={f[`option_${k}`]} onChange={(e) => setF({ ...f, [`option_${k}`]: e.target.value })} required />)}
      <input className="input" placeholder="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} />
      <select className="input" value={f.correct_option} onChange={(e) => setF({ ...f, correct_option: e.target.value })}>{['a', 'b', 'c', 'd'].map((k) => <option key={k} value={k}>Correct: {k.toUpperCase()}</option>)}</select>
      {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}<button className="btn sm:col-span-2">Add question</button></form>
    <input className="input" placeholder="Search questions or topics" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
    <div className="space-y-2">{data.rows.map((q) => <div key={q.id} className="card flex items-start justify-between gap-3 text-sm">
      <div><p className="font-medium">{q.text}</p><p className="text-slate-500">A) {q.option_a} · B) {q.option_b} · C) {q.option_c} · D) {q.option_d}</p><p className="text-xs text-emerald-700">Correct: {q.correct_option.toUpperCase()} · {q.topic}</p></div>
      <button className="btn-ghost shrink-0" onClick={() => del(q.id)}>Delete</button></div>)}</div>
    <div className="flex items-center justify-between"><button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span className="text-sm">Page {page} of {data.pages || 1}</span><button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div></div>);
}
