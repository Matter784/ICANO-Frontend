import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import TextInput from '../components/common/TextInput';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    surname: '',
    email: '',
    cellphone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword: _confirmPassword, ...data } = form;
      await register(data);
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.fieldErrors?.length) {
        const mapped = Object.fromEntries(
          data.fieldErrors.map(({ field, message }) => [field, message]),
        );
        setFieldErrors(mapped);
        setError(data.message || 'One or more fields are invalid');
      } else {
        setError(data?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <Camera className="h-8 w-8 text-brand-600" />
            <span className="text-2xl font-bold text-surface-900">ICANON</span>
            <span className="rounded-md bg-surface-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-surface-600">
              Admin
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-surface-900">
            Create admin account
          </h1>
          <p className="mt-1 text-sm text-surface-500">
            Get started managing ICANON
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-surface-200 bg-white p-6 shadow-sm"
        >
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <TextInput
                label="First Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John"
                icon={User}
                required
                error={fieldErrors.name}
              />
              <TextInput
                label="Last Name"
                name="surname"
                value={form.surname}
                onChange={handleChange}
                placeholder="Doe"
                required
                error={fieldErrors.surname}
                className="[&_input]:pl-4"
                pattern="^(?=.*[A-Za-z])[A-Za-z]+(['`-]?[A-Za-z]+)*$"
              />
            </div>

            <TextInput
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              icon={Mail}
              required
              autoComplete="email"
              error={fieldErrors.email}
            />

            <TextInput
              label="Cellphone"
              name="cellphone"
              type="tel"
              value={form.cellphone}
              onChange={handleChange}
              placeholder="0812345678"
              icon={Phone}
              error={fieldErrors.cellphone}
            />

            <TextInput
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              icon={Lock}
              required
              minLength={8}
              autoComplete="new-password"
              hint="Min 8 chars, with upper, lower, and a number."
              error={fieldErrors.password}
            />

            <TextInput
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              icon={Lock}
              required
              minLength={8}
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
            />
          </div>

          <Button type="submit" className="mt-6 w-full" loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-surface-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
