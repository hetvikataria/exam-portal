import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';

export default function Dashboard() {
  const { user } = useAuth(); const [d, setD] = useState(null);
  useEffect(() => { (user.role === 'admin' ? api.get('/admin/stats') : api.get('/me/results')).then((r) => setD(r.data)); }, [user.role]);
  if (!d) return <p>Loading…</p>;
  if (user.role === 'admin') {
    const send = async () => { try { const { data } = await api.post('/admin/send-report'); alert(`Report sent (${data.sent} users)`); } catch (e) { alert(e.message); } };
    return (<div className="space-y-4"><h1 className="text-xl font-semibold">Admin dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Object.entries(d).map(([k, v]) => <div key={k} className="card"><div className="text-2xl font-semibold">{v}</div><div className="text-sm capitalize text-slate-500">{k}</div></div>)}</div>
      <button className="btn" onClick={send}>Send weekly report now</button></div>);
  }
  const avg = d.length ? Math.round(d.reduce((s, r) => s + (r.score / r.total) * 100, 0) / d.length) : 0;
  return (<div className="space-y-4"><h1 className="text-xl font-semibold">Hi {user.name}</h1>
    <div className="grid grid-cols-2 gap-3"><div className="card"><div className="text-2xl font-semibold">{d.length}</div><div className="text-sm text-slate-500">Exams taken</div></div>
      <div className="card"><div className="text-2xl font-semibold">{avg}%</div><div className="text-sm text-slate-500">Average score</div></div></div>
    <div className="card"><h2 className="mb-2 font-medium">Your results</h2>
      {d.length === 0 ? <p className="text-sm text-slate-500">No results yet. <Link className="text-indigo-600" to="/exams">See scheduled exams</Link>.</p> :
        d.map((r, i) => <div key={i} className="flex justify-between border-t py-2 text-sm"><span>{r.title}</span><b>{r.score}/{r.total}</b></div>)}</div></div>);
}
