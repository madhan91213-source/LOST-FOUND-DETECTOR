import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, SearchCheck, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';

export function LoginPage() {
  useDocumentTitle('Sign In');
  const { login, authLoading, isLiveAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname;

  const submitLogin = async (targetEmail, targetPassword) => {
    setError('');
    if (!isValidEmail(targetEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!targetPassword || targetPassword.length < 4) {
      setError('Please enter your password.');
      return;
    }

    try {
      const signedIn = await login({ email: targetEmail, password: targetPassword });
      if (from && !from.startsWith('/admin')) {
        navigate(from, { replace: true });
      } else if (signedIn.role === USER_ROLES.ADMIN) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14243A] text-[#0E9F6E]">
            <SearchCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14243A]">Sign in to your account</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Manage reports, track matches, and verify ownership safely.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs sm:p-8">
          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="login-password" className="block text-sm font-semibold text-[#14243A]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#0E9F6E] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-11 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="min-h-11 w-full rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D] disabled:opacity-60"
          >
            {authLoading ? 'Signing In...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-[#64748B]">
            New to Lost &amp; Found Detective?{' '}
            <Link to="/register" className="font-semibold text-[#0E9F6E] hover:underline">
              Create an account
            </Link>
          </p>
        </form>

        {/* Demo role quick-access panel (shown in offline preview mode) */}
        {isLiveAuth ? (
          <div className="rounded-2xl border border-[#A7E8CE] bg-[#DDF7EC]/40 p-4 text-center text-xs text-[#0B6E4F]">
            <strong>Live Supabase Authentication Connected:</strong> Register a new public account or sign in with your verified credentials.
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Phase 1 Preview — Demo Sessions
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Supabase Auth connects when `.env` is configured. Preview either role using the sample accounts below:
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => submitLogin('maya.lin@example.com', 'DemoUser123')}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-2 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
              >
                <User className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
                Demo User
              </button>
              <button
                type="button"
                onClick={() => submitLogin('admin@lostandfounddetective.org', 'DemoAdmin123')}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#14243A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B1728]"
              >
                <Shield className="h-3.5 w-3.5 text-[#0E9F6E]" aria-hidden="true" />
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
