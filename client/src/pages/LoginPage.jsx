import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { useAuth } from '../hooks/useAuth';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to log in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      code="AUTH // 01"
      title="Welcome Back"
      subtitle="Authenticate to access your LinkOps matrix and telemetry."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div className="flex items-center gap-2.5 text-xs text-[#DBE0EB] bg-[#D71921]/15 border border-[#D71921]/45 rounded-xl px-3.5 py-2.5">
            <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
            <span>{error}</span>
          </div>
        )}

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
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="liquid-glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="liquid-glass-btn-primary w-full mt-3 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-[0.16em] active:scale-[0.99] transition-all cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Log In
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#DBE0EB]/12 text-center text-xs text-[#DBE0EB]/55">
        No account registered?{' '}
        <Link
          to="/register"
          className="font-bold text-[#DBE0EB] hover:underline underline-offset-4"
        >
          Create one
        </Link>
      </div>
    </AuthLayout>
  );
};
