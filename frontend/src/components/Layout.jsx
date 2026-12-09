import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const links = [['/', 'Dashboard'], ['/exams', 'Exams'], ['/materials', 'Study PDFs'],
    ...(user.role === 'admin' ? [['/questions', 'Questions'], ['/users', 'Users']] : [])];
  const cls = ({ isActive }) => `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`;
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <header className="flex items-center justify-between border-b bg-white px-4 py-3 md:hidden">
        <b>Exam Portal</b><button className="btn-ghost" onClick={() => setOpen(!open)}>Menu</button>
      </header>
      <aside className={`${open ? 'block' : 'hidden'} border-r bg-white p-4 md:block md:w-56 md:shrink-0`}>
        <div className="mb-6 hidden text-lg font-semibold md:block">Exam Portal</div>
        <nav className="space-y-1" onClick={() => setOpen(false)}>{links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{t}</NavLink>)}</nav>
        <div className="mt-6 border-t pt-4 text-sm text-slate-500">{user.name} ({user.role})
          <button className="btn-ghost mt-2 w-full" onClick={() => { logout(); nav('/login'); }}>Log out</button></div>
      </aside>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6"><Outlet /></main>
    </div>
  );
}
