import { useEffect, useState } from 'react';
import api from '../api';
export default function Users() {
  const [u, setU] = useState([]); useEffect(() => { api.get('/admin/users').then((r) => setU(r.data)); }, []);
  return (<div className="space-y-4"><h1 className="text-xl font-semibold">Users and progress</h1>
    <div className="card overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="text-slate-500">
      {['Name', 'Email', 'Joined', 'Exams', 'Avg %', 'PDFs read'].map((h) => <th key={h} className="pb-2 pr-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>{u.map((r) => <tr key={r.id} className="border-t"><td className="py-2 pr-3">{r.name}</td><td className="pr-3">{r.email}</td><td className="pr-3">{r.created_at.slice(0, 10)}</td>
        <td className="pr-3">{r.attempts}</td><td className="pr-3">{r.avg_pct ?? '–'}</td><td>{r.materials_read}</td></tr>)}</tbody></table>
      {u.length === 0 && <p className="pt-3 text-sm text-slate-500">No users have signed up yet.</p>}</div></div>);
}
