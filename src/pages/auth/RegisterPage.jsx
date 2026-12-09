import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, SearchCheck, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail, validatePassword } from '../../utils/validators';

export function RegisterPage() {
  useDocumentTitle('Create Account');
  const { register, authLoading } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {};
    if (!values.fullName.trim() || values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!isValidEmail(values.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const pwdErr = validatePassword(values.password);
    if (pwdErr) {
      nextErrors.password = pwdErr;
    }
    if (values.password !== values.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      const created = await register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      if (created?.requiresEmailConfirmation) {
        setConfirmationEmail(values.email);
        return;
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to create account.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14243A] text-[#0E9F6E]">
            <SearchCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14243A]">Create your public account</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Report lost or found belongings and receive secure match alerts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs sm:p-8">
          {confirmationEmail && (
            <div role="status" className="space-y-3 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] p-4 text-xs text-[#0B6E4F]">
              <p className="font-bold">Account created — verify your email</p>
              <p>
                We sent a confirmation link to <strong>{confirmationEmail}</strong>. Confirm your email address, then sign in.
              </p>
              <Link to="/login" className="inline-block font-bold underline">
                Go to Sign In &rarr;
              </Link>
            </div>
          )}

          {serverError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Full Name <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="reg-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'reg-name-err' : undefined}
                placeholder="Jordan Taylor"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
            {errors.fullName && (
              <p id="reg-name-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Email Address <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={values.email}
                onChange={(e) => handleChange('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'reg-email-err' : undefined}
                placeholder="you@example.com"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
            {errors.email && (
              <p id="reg-email-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Password <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <p id="reg-pwd-hint" className="mb-1.5 text-xs text-[#64748B]">
              Minimum 8 characters with at least one letter and one number.
            </p>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={values.password}
                onChange={(e) => handleChange('password', e.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={`reg-pwd-hint ${errors.password ? 'reg-pwd-err' : ''}`}
                placeholder="Create a strong password"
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
            {errors.password && (
              <p id="reg-pwd-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
              Confirm Password <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={values.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'reg-confirm-err' : undefined}
                placeholder="Re-enter your password"
                className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
            </div>
            {errors.confirmPassword && (
              <p id="reg-confirm-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#F7F9FC] p-3 text-xs text-[#64748B]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
            <span>Public sign-ups create standard community accounts. Administrator access is provisioned separately.</span>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="min-h-11 w-full rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B875D] disabled:opacity-60"
          >
            {authLoading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="text-center text-xs text-[#64748B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#0E9F6E] hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
