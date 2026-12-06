import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { DoodleAvatarPicker } from '../components/DoodleAvatarPicker';
import { useAuth } from '../hooks/useAuth';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [avatarStyle, setAvatarStyle] = useState('croodles');
  const [avatarSeed, setAvatarSeed] = useState('');
  const [seedCustomized, setSeedCustomized] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'name' && !seedCustomized) {
      setAvatarSeed(value);
    }
    if (error) setError('');
  };

  const handleSelectSeed = (nextSeed) => {
    setAvatarSeed(nextSeed);
    setSeedCustomized(nextSeed.trim() !== formData.name.trim());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const name = formData.name.trim();
    const email = formData.email.trim();
    const { password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (name.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        confirmPassword,
        avatarStyle,
        avatarSeed: avatarSeed.trim() || name,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to register. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      wide
      code="INIT // 02"
      title="Create Account"
      subtitle="Provision your LinkOps workspace and pick your doodle identity."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && (
          <div className="flex items-center gap-2.5 text-xs text-[#DBE0EB] bg-[#D71921]/15 border border-[#D71921]/45 rounded-xl px-3.5 py-2.5">
            <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Form Column: Credentials */}
          <div className="md:col-span-6 space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
              >
                Full name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Alex Rivera"
                  className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 chars"
                  className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#DBE0EB]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Right Form Column: Doodle Art Avatar Picker */}
          <div className="md:col-span-6 md:pl-5 md:border-l md:border-white/12">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/70 mb-2.5">
              Profile Doodle Avatar
            </p>
            <DoodleAvatarPicker
              baseName={formData.name}
              avatarStyle={avatarStyle}
              avatarSeed={avatarSeed}
              onChangeStyle={setAvatarStyle}
              onChangeSeed={handleSelectSeed}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#DBE0EB]/55">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-bold text-[#DBE0EB] hover:underline underline-offset-4"
            >
              Log in
            </Link>
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="liquid-glass-btn-primary inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-[0.16em] active:scale-[0.99] transition-all cursor-pointer sm:min-w-[210px]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Register
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};
