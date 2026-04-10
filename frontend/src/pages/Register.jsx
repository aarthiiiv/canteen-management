import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CheckCircle2, Building2, GraduationCap,
  ArrowLeft, Briefcase, Phone, User as UserIcon,
} from 'lucide-react';

const Register = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const initialId = location.state?.id || '';
  const mode      = location.state?.mode || 'Student';

  const [formData, setFormData] = useState({
    id:          initialId,
    firstName:   '',
    lastName:    '',
    phone:       '',
    department:  '',
    year:        '',
    section:     '',
    designation: '',
  });

  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!initialId) navigate('/'); }, [initialId, navigate]);

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
      const payload  = {
        id:          formData.id,
        name:        fullName,
        phone:       formData.phone,
        department:  formData.department,
        year:        formData.year,
        section:     formData.section,
        designation: formData.designation,
        role:        mode.toLowerCase(),
      };
      const { data } = await axios.post('http://localhost:5000/api/auth/register', payload);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bk-surface2)',
    borderColor:     'var(--bk-border)',
    color:           'var(--bk-text)',
  };

  const labelStyle = { color: 'var(--bk-text3)' };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bk-bg)' }}>

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-4 border-b" style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
        <button onClick={() => navigate('/')} className="p-2 rounded-xl" style={{ color: 'var(--bk-text2)' }}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-black text-lg leading-tight" style={{ color: 'var(--bk-text)' }}>Create Account</h2>
          <p className="text-xs font-medium" style={{ color: 'var(--bk-text3)' }}>{mode} registration</p>
        </div>
      </div>

      {/* ── ID banner ─────────────────────────────────────────────────── */}
      <div className="mx-4 mt-4 rounded-2xl px-4 py-3 flex items-center gap-3" style={{ backgroundColor: 'var(--bk-yellow)' }}>
        <div className="w-9 h-9 bg-[#1C1C1C]/10 rounded-xl flex items-center justify-center">
          {mode === 'Student' ? <UserIcon className="w-5 h-5 text-[#1C1C1C]" /> : <Briefcase className="w-5 h-5 text-[#1C1C1C]" />}
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#5a4800]">{mode} ID</p>
          <p className="font-black text-[#1C1C1C] text-base tracking-wide">{formData.id}</p>
        </div>
      </div>

      {/* ── Form ──────────────────────────────────────────────────────── */}
      <div className="flex-1 px-4 pb-10 mt-4">
        <div className="max-w-xl mx-auto rounded-2xl border p-5 shadow-sm" style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
          <form onSubmit={handleRegister} className="space-y-4">

            {/* First name + Last name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5" style={labelStyle}>
                  First Name
                </label>
                <input
                  name="firstName" type="text" required
                  value={formData.firstName} onChange={handleChange}
                  placeholder="e.g. Sanjay"
                  className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5" style={labelStyle}>
                  Last Name
                </label>
                <input
                  name="lastName" type="text" required
                  value={formData.lastName} onChange={handleChange}
                  placeholder="e.g. Kumar"
                  className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1" style={labelStyle}>
                <Phone className="w-3 h-3" /> Mobile Number
              </label>
              <input
                name="phone" type="tel" required
                value={formData.phone} onChange={handleChange}
                placeholder="e.g. 9876543210"
                className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                style={inputStyle}
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1" style={labelStyle}>
                <Building2 className="w-3 h-3" /> Department
              </label>
              <select
                name="department" required
                value={formData.department} onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                style={inputStyle}
              >
                <option value="">Select Department...</option>
                <option value="CSE">Computer Science</option>
                <option value="ECE">Electronics</option>
                <option value="MECH">Mechanical</option>
                <option value="CIVIL">Civil</option>
                <option value="IT">Information Tech</option>
                <option value="ADMIN">Administration</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Student-only fields */}
            {mode === 'Student' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1" style={labelStyle}>
                    <GraduationCap className="w-3 h-3" /> Year
                  </label>
                  <select
                    name="year" required
                    value={formData.year} onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                    style={inputStyle}
                  >
                    <option value="">Year...</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5" style={labelStyle}>
                    Section
                  </label>
                  <input
                    name="section" type="text" required
                    value={formData.section} onChange={handleChange}
                    placeholder="e.g. 1"
                    maxLength="2"
                    className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition uppercase"
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Staff-only field */}
            {mode === 'Staff' && (
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1" style={labelStyle}>
                  <Briefcase className="w-3 h-3" /> Designation
                </label>
                <input
                  name="designation" type="text" required
                  value={formData.designation} onChange={handleChange}
                  placeholder="e.g. Professor, Registrar"
                  className="w-full px-3 py-2.5 rounded-xl border font-bold text-sm outline-none focus:border-yellow-400 transition"
                  style={inputStyle}
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl px-4 py-3" style={{ backgroundColor: '#2a1010', border: '1px solid #5a2020' }}>
                <p className="text-sm text-red-400 font-bold">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-white text-base flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-95 disabled:opacity-60 mt-2"
              style={{ backgroundColor: 'var(--bk-green)' }}
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Processing…</>
              ) : (
                <><CheckCircle2 className="w-5 h-5" /> Activate Profile</>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;