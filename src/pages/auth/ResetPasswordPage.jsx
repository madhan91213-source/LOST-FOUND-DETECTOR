import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { authService } from '../../services/authService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { validatePassword } from '../../utils/validators';

export function ResetPasswordPage() {
  useDocumentTitle('Reset Password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const pwdErr = validatePassword(password);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await authService.resetPassword({ token: 'demo-reset', newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Reset your password</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Choose a strong new password for your Lost &amp; Found Detective account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs sm:p-8">
          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {done ? (
            <div role="status" className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DDF7EC] text-[#0E9F6E]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-[#14243A]">Password updated</p>
              <Link
                to="/login"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                Proceed to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="reset-pwd" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
                  <input
                    id="reset-pwd"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
                  <input
                    id="reset-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="min-h-11 w-full rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                Update Password
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
