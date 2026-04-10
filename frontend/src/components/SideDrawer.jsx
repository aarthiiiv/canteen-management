import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  X, Home, ClipboardList, UserCircle, LogOut,
  Sun, Moon, ShieldCheck, BarChart2, Layers,
  FileText, CalendarDays,
} from 'lucide-react';

// ── Student / Staff drawer ────────────────────────────────────────────────────
export const StudentDrawer = ({ open, onClose, user, logout }) => {
  const navigate  = useNavigate();
  const { dark, toggle } = useTheme();

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else       document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const go = (path) => { onClose(); navigate(path); };

  const firstName = (user?.name || '').split(' ')
    .find(p => !['dr','mr','mrs','ms','prof'].includes(p.toLowerCase().replace('.','')))
    || (user?.name || '').split(' ')[0];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 transition-opacity duration-300"
        style={{
          backgroundColor: 'rgba(0,0,0,0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
        }}
      />

      {/* Drawer panel */}
      <div
        className="fixed top-0 left-0 h-full z-50 flex flex-col shadow-2xl transition-transform duration-300"
        style={{
          width: '280px',
          backgroundColor: 'var(--bk-surface)',
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4 flex items-center justify-between" style={{ backgroundColor: 'var(--bk-yellow)' }}>
          <div>
            <p className="text-lg font-black text-[#1C1C1C] leading-tight">Hey, {firstName}!</p>
            <p className="text-xs text-[#5a4800] font-medium mt-0.5">{user?.role === 'staff' ? 'Staff' : 'Student'} · {user?.department}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-black/10 hover:bg-black/20 transition">
            <X className="w-5 h-5 text-[#1C1C1C]" />
          </button>
        </div>

        {/* Nav items */}
        <div className="flex-1 overflow-y-auto py-3 px-3">
          <NavItem icon={<Home className="w-5 h-5" />}         label="Menu"         onClick={() => go('/dashboard')} />
          <NavItem icon={<ClipboardList className="w-5 h-5" />} label="My Orders"    onClick={() => go('/history')} />
          <NavItem icon={<UserCircle className="w-5 h-5" />}    label="Profile"      onClick={() => go('/profile')} />

          <div className="my-3 border-t" style={{ borderColor: 'var(--bk-border)' }} />

          {/* Dark mode toggle */}
          <div className="flex items-center justify-between px-4 py-3 rounded-2xl mb-1"
            style={{ backgroundColor: 'var(--bk-surface2)' }}>
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5" style={{ color: 'var(--bk-text2)' }} />
                    : <Sun  className="w-5 h-5" style={{ color: 'var(--bk-text2)' }} />}
              <span className="text-sm font-bold" style={{ color: 'var(--bk-text)' }}>
                {dark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </div>
            <button
              onClick={toggle}
              className="relative w-11 h-6 rounded-full transition-colors duration-300"
              style={{ backgroundColor: dark ? '#5C6BC0' : '#E0E0E0' }}
            >
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${dark ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Logout at bottom */}
        <div className="px-3 pb-6 pt-2 border-t" style={{ borderColor: 'var(--bk-border)' }}>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition"
            style={{ backgroundColor: '#FFF0F0', color: '#CC0000' }}
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    </>
  );
};

// ── Admin drawer ──────────────────────────────────────────────────────────────
export const AdminDrawer = ({ open, onClose, user, logout, activeSection, setSection }) => {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else       document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const go = (section) => { setSection(section); onClose(); };

  const adminSections = [
    { key: 'Orders',    icon: <FileText className="w-5 h-5" />,    label: 'Live Orders'  },
    { key: 'History',   icon: <CalendarDays className="w-5 h-5" />, label: 'History'      },
    { key: 'Menu',      icon: <Layers className="w-5 h-5" />,       label: 'Menu Manager' },
    { key: 'Analytics', icon: <BarChart2 className="w-5 h-5" />,    label: 'Analytics'    },
  ];

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 transition-opacity duration-300"
        style={{
          backgroundColor: 'rgba(0,0,0,0.5)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
        }}
      />

      <div
        className="fixed top-0 left-0 h-full z-50 flex flex-col shadow-2xl transition-transform duration-300"
        style={{
          width: '280px',
          backgroundColor: 'var(--bk-surface)',
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4 flex items-center justify-between" style={{ backgroundColor: '#1C1C1C' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--bk-yellow)' }}>
              <ShieldCheck className="w-5 h-5 text-[#1C1C1C]" />
            </div>
            <div>
              <p className="text-base font-black text-white leading-tight">Admin Panel</p>
              <p className="text-xs text-gray-400 font-medium">{user?.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Sections */}
        <div className="flex-1 overflow-y-auto py-3 px-3">
          <p className="text-[10px] font-black uppercase tracking-widest px-3 mb-2" style={{ color: 'var(--bk-text3)' }}>
            Sections
          </p>
          {adminSections.map(s => (
            <button
              key={s.key}
              onClick={() => go(s.key)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl mb-1 font-bold text-sm transition-all text-left"
              style={{
                backgroundColor: activeSection === s.key ? 'var(--bk-yellow)' : 'transparent',
                color:           activeSection === s.key ? '#1C1C1C'           : 'var(--bk-text2)',
              }}
            >
              {s.icon}
              {s.label}
              {s.key === 'Orders' && activeSection !== 'Orders' && (
                <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          ))}

          <div className="my-3 border-t" style={{ borderColor: 'var(--bk-border)' }} />

          <button
            onClick={() => { navigate('/profile'); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition"
            style={{ color: 'var(--bk-text2)' }}
          >
            <UserCircle className="w-5 h-5" /> Profile
          </button>

          {/* Dark mode */}
          <div className="flex items-center justify-between px-4 py-3 rounded-2xl mt-1"
            style={{ backgroundColor: 'var(--bk-surface2)' }}>
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5" style={{ color: 'var(--bk-text2)' }} />
                    : <Sun  className="w-5 h-5" style={{ color: 'var(--bk-text2)' }} />}
              <span className="text-sm font-bold" style={{ color: 'var(--bk-text)' }}>
                {dark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </div>
            <button
              onClick={toggle}
              className="relative w-11 h-6 rounded-full transition-colors duration-300"
              style={{ backgroundColor: dark ? '#5C6BC0' : '#E0E0E0' }}
            >
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${dark ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Logout */}
        <div className="px-3 pb-6 pt-2 border-t" style={{ borderColor: 'var(--bk-border)' }}>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition"
            style={{ backgroundColor: '#FFF0F0', color: '#CC0000' }}
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </div>
    </>
  );
};

// ── Shared nav item ───────────────────────────────────────────────────────────
const NavItem = ({ icon, label, onClick, active }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl mb-1 font-bold text-sm transition-all text-left"
    style={{
      backgroundColor: active ? 'var(--bk-yellow)' : 'transparent',
      color: active ? '#1C1C1C' : 'var(--bk-text2)',
    }}
  >
    {icon}
    {label}
  </button>
);