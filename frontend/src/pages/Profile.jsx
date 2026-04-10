import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  UserCircle, BadgeCheck, Phone, Briefcase,
  Building2, ArrowLeft, LogOut, Trash2, AlertTriangle, X,
} from 'lucide-react';

// ── Delete confirmation modal — 2 steps: warning → deleting ──────────────────
const DeleteModal = ({ user, onClose, onDeleted }) => {
  const [step, setStep] = useState(1); // 1 = warning, 2 = deleting
  const [error, setError] = useState('');

  const handleDelete = async () => {
    try {
      setStep(2);
      await axios.delete('http://localhost:5000/api/auth/delete-account', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      onDeleted();
    } catch (e) {
      console.error(e);
      setError('Something went wrong. Please try again.');
      setStep(1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-4 pb-4 sm:pb-0">
      <div className="w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden" style={{ backgroundColor: 'var(--bk-surface)' }}>

        {/* Step 1 — Warning */}
        {step === 1 && (
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <button onClick={onClose} className="p-2" style={{ color: 'var(--bk-text3)' }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-black" style={{ color: 'var(--bk-text)' }}>Delete account?</h3>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--bk-text2)' }}>
                This will remove your profile and login access. Your order history stays visible to the canteen admin.
              </p>
            </div>

            <div className="rounded-2xl p-4 space-y-2" style={{ backgroundColor: '#2a1010', border: '1px solid #5a2020' }}>
              {[
                'Your profile will be deleted',
                "You won't be able to log in again",
                'Your orders remain visible to admin',
                'You have 30 days to restore your account',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold text-red-300">{item}</p>
                </div>
              ))}
            </div>

            {error && <p className="text-xs font-bold text-red-500">{error}</p>}

            <div className="flex gap-3 pt-1">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition border-2"
                style={{ borderColor: 'var(--bk-border)', color: 'var(--bk-text2)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-black text-sm hover:bg-red-700 transition"
              >
                Delete forever
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Deleting spinner */}
        {step === 2 && (
          <div className="p-10 flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
            <p className="font-black" style={{ color: 'var(--bk-text)' }}>Deleting your account…</p>
            <p className="text-xs text-center" style={{ color: 'var(--bk-text3)' }}>Please wait, this only takes a moment.</p>
          </div>
        )}

      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════
const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!user) { navigate('/'); return null; }

  const isAdmin = user.role === 'admin';

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--bk-bg)' }}>
      <div className="w-full max-w-md rounded-3xl shadow-xl overflow-hidden border" style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>

        {/* Yellow header banner */}
        <div className="h-28 relative flex items-center px-5" style={{ backgroundColor: 'var(--bk-yellow)' }}>
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-[#1C1C1C] hover:bg-black/10 transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <p className="ml-3 font-black text-[#1C1C1C] text-lg">My Profile</p>
          {isAdmin && (
            <span className="ml-auto bg-[#1C1C1C] text-[#F8CB46] text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1">
              <BadgeCheck className="w-3 h-3" /> Admin
            </span>
          )}
        </div>

        {/* Avatar */}
        <div className="relative flex justify-center -mt-12 mb-3">
          <div className="p-1.5 rounded-full" style={{ backgroundColor: 'var(--bk-surface)' }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--bk-yellow)' }}>
              <UserCircle className="w-12 h-12 text-[#1C1C1C]" />
            </div>
          </div>
        </div>

        {/* Name & ID */}
        <div className="text-center px-6 pb-2">
          <h2 className="text-xl font-black" style={{ color: 'var(--bk-text)' }}>{user.name}</h2>
          <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--bk-text3)' }}>ID: {user.id}</p>
        </div>

        {/* Info rows */}
        <div className="px-5 py-3 space-y-2.5">
          <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={user.phone || 'Not registered'} />
          <InfoRow
            icon={user.role === 'student' ? <GradCap /> : <Briefcase className="w-4 h-4" />}
            label="Role"
            value={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          />
          <InfoRow icon={<Building2 className="w-4 h-4" />} label="Department" value={user.department || 'Central'} />
          {user.role === 'student' && user.year && (
            <InfoRow icon={<GradCap />} label="Year & Section" value={`Year ${user.year} — Section ${user.section}`} />
          )}
          {user.role === 'staff' && user.designation && (
            <InfoRow icon={<Briefcase className="w-4 h-4" />} label="Designation" value={user.designation} />
          )}
        </div>

        {/* Actions */}
        <div className="p-5 space-y-2.5 border-t mt-2" style={{ borderColor: 'var(--bk-border)', backgroundColor: 'var(--bk-surface2)' }}>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center justify-center py-3.5 rounded-2xl font-black transition border"
            style={{ backgroundColor: '#FFF0F0', color: '#CC0000', borderColor: '#FFCCCC' }}
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </button>

          {!isAdmin && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="w-full flex items-center justify-center py-3 rounded-2xl font-bold text-sm transition border border-dashed"
              style={{ color: 'var(--bk-text3)', borderColor: 'var(--bk-border)' }}
            >
              <Trash2 className="w-4 h-4 mr-2" /> Delete account permanently
            </button>
          )}
        </div>

      </div>

      {showDeleteModal && (
        <DeleteModal
          user={user}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={() => { setShowDeleteModal(false); logout(); navigate('/'); }}
        />
      )}
    </div>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-center p-3 rounded-xl border" style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
    <div className="p-1.5 rounded-lg mr-3 flex-shrink-0" style={{ backgroundColor: 'var(--bk-surface2)', color: 'var(--bk-text2)' }}>{icon}</div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--bk-text3)' }}>{label}</p>
      <p className="font-bold text-sm" style={{ color: 'var(--bk-text)' }}>{value}</p>
    </div>
  </div>
);

const GradCap = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
);

export default Profile;