import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { ArrowRight, Lock, User as UserIcon, Shield, Briefcase } from 'lucide-react';

const Login = () => {
  const [id, setId]               = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loginMode, setLoginMode] = useState('Student');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);

  const { login } = useContext(AuthContext);
  const navigate  = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (loginMode === 'Admin') {
        const { data } = await axios.post('http://localhost:5000/api/auth/admin', { username: adminUser, password: adminPass });
        login(data);
        navigate('/admin');
      } else {
        const { data } = await axios.post('http://localhost:5000/api/auth/login', { id });
        if (data.requiresRegistration) {
          navigate('/register', { state: { id: data.id, mode: loginMode } });
        } else {
          login(data);
          navigate('/dashboard', { state: { accountRestored: data.accountRestored } });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed, please try again.');
    } finally {
      setLoading(false);
    }
  };

  const MODES = [
    { key: 'Student', icon: <UserIcon className="w-4 h-4" /> },
    { key: 'Staff',   icon: <Briefcase className="w-4 h-4" /> },
    { key: 'Admin',   icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bk-bg)' }}>

      {/* ── Top bar ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🛒</span>
          <div>
            <p className="text-lg font-black leading-tight" style={{ color: 'var(--bk-text)' }}>SmartCanteen</p>
            <p className="text-[10px] font-medium" style={{ color: 'var(--bk-text3)' }}>Campus Dining · Fast &amp; Easy</p>
          </div>
        </div>
        <ThemeToggle />
      </div>

      {/* ── Yellow hero banner ──────────────────────────────────────── */}
      <div className="mx-4 mt-5 rounded-2xl px-5 py-6 flex items-center justify-between" style={{ backgroundColor: 'var(--bk-yellow)' }}>
        <div>
          <p className="text-2xl font-black text-[#1C1C1C] leading-tight">Order your<br/>canteen food</p>
          <p className="text-sm font-semibold text-[#5a4800] mt-1">Fresh · Fast · Cashless</p>
        </div>
        <span className="text-6xl">🍱</span>
      </div>

      {/* ── Login card ──────────────────────────────────────────────── */}
      <div className="flex-1 flex items-start justify-center px-4 mt-6 pb-10">
        <div className="w-full max-w-sm rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>

          <h2 className="text-xl font-black mb-1" style={{ color: 'var(--bk-text)' }}>Log in</h2>
          <p className="text-sm mb-5" style={{ color: 'var(--bk-text2)' }}>Select your role to continue</p>

          {/* Mode toggle */}
          <div className="flex gap-1.5 p-1 rounded-xl mb-5" style={{ backgroundColor: 'var(--bk-surface2)' }}>
            {MODES.map(m => (
              <button
                key={m.key}
                type="button"
                onClick={() => setLoginMode(m.key)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-black text-sm transition-all"
                style={{
                  backgroundColor: loginMode === m.key ? 'var(--bk-yellow)' : 'transparent',
                  color: loginMode === m.key ? '#1C1C1C' : 'var(--bk-text2)',
                  boxShadow: loginMode === m.key ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
                }}
              >
                {m.icon} {m.key}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {(loginMode === 'Student' || loginMode === 'Staff') ? (
              <div>
                <label className="block text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--bk-text2)' }}>
                  {loginMode === 'Student' ? 'University / Roll No.' : 'Employee ID'}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--bk-text3)' }}>
                    {loginMode === 'Student' ? <UserIcon className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                  </div>
                  <input
                    type="text"
                    required
                    value={id}
                    onChange={e => setId(e.target.value.toUpperCase())}
                    placeholder={loginMode === 'Student' ? '21CSE...' : 'EMP...'}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border font-bold text-base outline-none transition"
                    style={{
                      backgroundColor: 'var(--bk-surface2)',
                      borderColor: 'var(--bk-border)',
                      color: 'var(--bk-text)',
                    }}
                  />
                </div>
                <p className="text-xs mt-2 font-medium" style={{ color: 'var(--bk-text3)' }}>
                  New? You'll be directed to registration automatically.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: 'var(--bk-text2)' }}>Admin Username</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color:'var(--bk-text3)' }} />
                    <input type="text" required value={adminUser} onChange={e => setAdminUser(e.target.value)}
                      placeholder="Username"
                      className="w-full pl-9 pr-4 py-3 rounded-xl border font-bold outline-none"
                      style={{ backgroundColor:'var(--bk-surface2)', borderColor:'var(--bk-border)', color:'var(--bk-text)' }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest mb-1.5" style={{ color:'var(--bk-text2)' }}>Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color:'var(--bk-text3)' }} />
                    <input type="password" required value={adminPass} onChange={e => setAdminPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-4 py-3 rounded-xl border font-bold outline-none"
                      style={{ backgroundColor:'var(--bk-surface2)', borderColor:'var(--bk-border)', color:'var(--bk-text)' }}
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <p className="text-sm text-red-700 font-bold">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-base flex items-center justify-center gap-2 transition-opacity hover:opacity-90 active:scale-95 disabled:opacity-60"
              style={{ backgroundColor: loginMode === 'Admin' ? '#1C1C1C' : 'var(--bk-green)', color: '#FFFFFF' }}
            >
              {loading ? 'Please wait…' : loginMode === 'Admin' ? 'Secure Login' : 'Continue'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;