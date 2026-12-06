import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
  Save,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DoodleAvatarPicker } from '../components/DoodleAvatarPicker';
import { TypewriterText } from '../components/TypewriterText';
import { Toast } from '../components/Toast';
import { useAuth } from '../hooks/useAuth';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarStyle, setAvatarStyle] = useState(user?.avatarStyle || 'croodles');
  const [avatarSeed, setAvatarSeed] = useState(user?.avatarSeed || user?.name || 'LinkOps');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAvatarStyle(user.avatarStyle || 'croodles');
      setAvatarSeed(user.avatarSeed || user.name || 'LinkOps');
    }
  }, [user]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (newPassword || currentPassword || confirmNewPassword) {
      if (!currentPassword) {
        setError('Please enter your current password to change your password.');
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setError('New passwords do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        avatarStyle,
        avatarSeed: avatarSeed.trim() || trimmedName,
      };

      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
        payload.confirmNewPassword = confirmNewPassword;
      }

      await updateProfile(payload);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Profile updated');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update profile. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="nothing-panel-strong rounded-3xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-panel-in">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/55 min-h-[1rem]">
              <TypewriterText
                phrases={[
                  'SYS // OPERATOR PROFILE',
                  'DOODLE AVATAR // DICEBEAR SVG',
                  'IDENTITY CONFIG // READY',
                ]}
              />
            </p>
            <h1 className="font-dot text-2xl sm:text-3xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1">
              Edit Profile
            </h1>
          </div>

          <Link
            to="/dashboard"
            className="liquid-glass-subtle inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] text-[#DBE0EB] hover:border-white/35 transition-all self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Doodle Art Avatar Selector */}
          <section
            style={{ animationDelay: '90ms' }}
            className="lg:col-span-5 nothing-panel-strong rounded-3xl p-6 space-y-5 animate-panel-in"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/55">
                01 // DOODLE ART AVATAR
              </p>
              <h2 className="font-dot text-xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1">
                Identity Glyph
              </h2>
              <p className="text-xs text-[#DBE0EB]/60 mt-1">
                Unique hand-drawn doodle art generated deterministically from your username or seed.
              </p>
            </div>

            <DoodleAvatarPicker
              baseName={name || user?.name}
              avatarStyle={avatarStyle}
              avatarSeed={avatarSeed}
              onChangeStyle={setAvatarStyle}
              onChangeSeed={setAvatarSeed}
              showSeedInput
            />
          </section>

          {/* Right Column: Account Details & Password */}
          <section
            style={{ animationDelay: '160ms' }}
            className="lg:col-span-7 nothing-panel-strong rounded-3xl p-6 sm:p-7 space-y-5 animate-panel-in flex flex-col justify-between"
          >
            <div className="space-y-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/55">
                  02 // OPERATOR DETAILS
                </p>
                <h2 className="font-dot text-xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1">
                  Account &amp; Security
                </h2>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 text-xs text-[#DBE0EB] bg-[#D71921]/15 border border-[#D71921]/45 rounded-xl px-3.5 py-2.5 animate-panel-in">
                  <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
                  >
                    Full Name / Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        const nextName = e.target.value;
                        setName(nextName);
                        if (!avatarSeed || avatarSeed === name) {
                          setAvatarSeed(nextName);
                        }
                        if (error) setError('');
                      }}
                      placeholder="Your full name"
                      className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="profile-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="you@example.com"
                      className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/55">
                    03 // PASSWORD ROTATION (OPTIONAL)
                  </p>
                  <p className="text-xs text-[#DBE0EB]/50 mt-0.5">
                    Leave blank to keep your existing password.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="current-password"
                    className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter current password"
                      className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Min. 6 characters"
                        className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="confirm-new-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmNewPassword}
                        onChange={(e) => {
                          setConfirmNewPassword(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Repeat new password"
                        className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15 flex items-center justify-end gap-3">
              <Link
                to="/dashboard"
                className="liquid-glass-subtle px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] text-[#DBE0EB] hover:border-white/35 transition-all"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="liquid-glass-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-[0.14em] transition-all cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </section>
        </form>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </DashboardLayout>
  );
};
