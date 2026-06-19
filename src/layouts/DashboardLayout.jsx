import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../hooks/useTheme';
import { ThemeToggle } from '../components/ThemeToggle';
import { Button } from '../components/Button';

const nav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/deployments', label: 'Deployments' },
  { to: '/logs', label: 'Logs' },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-mint-400/90 text-neutral-900 shadow-sm dark:bg-mint-500 dark:text-neutral-950'
      : 'text-neutral-600 hover:bg-cream-200/70 dark:text-cream-200/80 dark:hover:bg-neutral-800'
  }`;

export function DashboardLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-100 text-neutral-900 dark:bg-surface-dark dark:text-cream-50">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-cream-200/80 bg-cream-50/90 p-4 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80 lg:block">
          <Link to="/" className="mb-8 flex items-center gap-2 rounded-xl px-2 py-1 transition hover:bg-cream-200/60 dark:hover:bg-neutral-800/80">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-400 text-lg font-black text-neutral-900 dark:bg-mint-500">
              DM
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">DeployMate</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">One-click deploys</p>
            </div>
          </Link>
          <nav className="space-y-1">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/dashboard'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="fixed inset-x-0 top-0 z-40 border-b border-cream-200/80 bg-cream-50/90 px-4 py-3 shadow-sm backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/85 lg:left-64">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-400 text-sm font-black text-neutral-900 lg:hidden dark:bg-mint-500">
                  DM
                </div>
                <div className="min-w-0 lg:hidden">
                  <p className="truncate text-sm font-bold">DeployMate</p>
                </div>
                <nav className="hidden items-center gap-1 md:flex lg:hidden">
                  {nav.map((item) => (
                    <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/dashboard'}>
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle theme={theme} onToggle={toggle} />
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-semibold text-neutral-800 dark:text-cream-100">{user?.name || 'User'}</p>
                  <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">{user?.email}</p>
                </div>
                <Button type="button" variant="secondary" className="!px-3 !py-2 text-xs" onClick={handleLogout}>
                  Log out
                </Button>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-[4.5rem] lg:pt-[4.75rem]">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
