import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signup } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';
import { validateSignup } from '../utils/validation';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useTheme } from '../hooks/useTheme';
import { ThemeToggle } from '../components/ThemeToggle';
import { getPostAuthDestination } from '../utils/authRedirect';
import { CursorGlowLayer } from '../components/CursorGlowLayer';

export function SignupPage() {
  const token = useAuthStore((s) => s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { theme, toggle } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to={getPostAuthDestination(location.state?.from, { consumeSession: true })} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateSignup({ name, email, password, confirm });
    setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const data = await signup({ name: name.trim(), email: email.trim(), password });
      setAuth(data.user, data.token);
      toast.success('Account created');
      navigate(getPostAuthDestination(location.state?.from, { consumeSession: true }), { replace: true });
    } catch (err) {
      toast.error(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-cream-100 dark:bg-surface-dark">
      <CursorGlowLayer />
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="text-sm font-semibold text-neutral-600 underline-offset-2 hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-cream-100"
        >
          ← Home
        </Link>
        <ThemeToggle theme={theme} onToggle={toggle} />
      </div>
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-400 text-xl font-black text-neutral-900 dark:bg-mint-500">
              DM
            </div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-cream-50">Create your DeployMate account</h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Free to start. Connect your backend when ready.</p>
          </div>
          <Card className="!p-8">
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              <Input label="Name (optional)" name="name" value={name} onChange={(e) => setName(e.target.value)} />
              <Input
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <Input
                label="Password"
                type="password"
                name="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />
              <Input
                label="Confirm password"
                type="password"
                name="confirm"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                error={errors.confirm}
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating account…' : 'Sign up'}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
              Already have an account?{' '}
              <Link className="font-semibold text-mint-700 underline-offset-2 hover:underline dark:text-mint-300" to="/login">
                Sign in
              </Link>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
