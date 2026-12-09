import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { authService } from '../../services/authService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail } from '../../utils/validators';

export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      const res = await authService.requestPasswordReset(email);
      setStatusMessage(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div>
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#14243A]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Sign In
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-[#14243A]">Forgot your password?</h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Enter the email associated with your account and we&apos;ll prepare a password reset flow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs sm:p-8">
          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {statusMessage ? (
            <div role="status" className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#A7E8CE] bg-[#DDF7EC] p-4 text-xs text-[#0B6E4F]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
              <Link
                to="/reset-password"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#14243A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B1728]"
              >
                Continue to Reset Password Page
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-semibold text-[#14243A]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-11 w-full rounded-xl border border-[#E5EAF0] py-2.5 pr-4 pl-10 text-sm text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="min-h-11 w-full rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B875D]"
              >
                Send Reset Instructions
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
