import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, SearchCheck, Shield, LayoutDashboard, LogOut, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#0E9F6E]' : 'text-[#172B45] hover:text-[#0E9F6E]'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EAF0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14243A] text-[#0E9F6E]">
            <SearchCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-[#14243A] sm:text-lg">
            Lost &amp; Found <span className="text-[#0E9F6E]">Detective</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/explore" className={navLinkClass}>
              Explore Items
            </NavLink>
          )}
          <Link to="/#how-it-works" className="text-sm font-medium text-[#172B45] transition-colors hover:text-[#0E9F6E]">
            How It Works
          </Link>
          <Link to="/#about" className="text-sm font-medium text-[#172B45] transition-colors hover:text-[#0E9F6E]">
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3.5 py-2 text-sm font-semibold text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
              >
                {isAdmin ? (
                  <Shield className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
                )}
                {isAdmin ? 'Admin Console' : 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={`Signed in as ${user?.fullName}`}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-[#64748B] hover:bg-slate-100 hover:text-[#14243A]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#14243A] transition-colors hover:bg-[#F7F9FC]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#0E9F6E] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B875D]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#14243A] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-primary-nav" className="border-t border-[#E5EAF0] bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-2">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#172B45] hover:bg-[#F7F9FC]">
              Home
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/explore" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#172B45] hover:bg-[#F7F9FC]">
                Explore Items
              </NavLink>
            )}
            <Link to="/#how-it-works" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#172B45] hover:bg-[#F7F9FC]">
              How It Works
            </Link>
            <Link to="/#about" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#172B45] hover:bg-[#F7F9FC]">
              About
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#E5EAF0] pt-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#14243A] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {isAdmin ? 'Admin Console' : 'Dashboard'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-[#E5EAF0] px-4 py-2.5 text-center text-sm font-semibold text-[#64748B]"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#E5EAF0] px-4 py-2.5 text-center text-sm font-semibold text-[#14243A]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#0E9F6E] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
