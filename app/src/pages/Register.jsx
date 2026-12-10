import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Mail, Lock, User, Phone, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    surname: "",
    email: "",
    cellphone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value.trim() }));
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
    setError("");
    setFieldErrors({});

    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword: _confirmPassword, ...data } = form;
      await register(data);
      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;
      if (data?.fieldErrors?.length) {
        // map array of { field, message } into a { fieldName: message } lookup
        const mapped = Object.fromEntries(
          data.fieldErrors.map(({ field, message }) => [field, message]),
        );
        setFieldErrors(mapped);
        setError(data.message || "One or more fields are invalid");
      } else {
        setError(data?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Returns border + ring classes depending on whether the field has an error
  const inputClass = (field, extraPadding = "pl-10") =>
    [
      "w-full rounded-lg border py-2.5 pr-4 text-sm text-surface-800 placeholder:text-surface-400 focus:outline-none focus:ring-2",
      extraPadding,
      fieldErrors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
        : "border-surface-300 focus:border-brand-500 focus:ring-brand-500/20",
    ].join(" ");

  const FieldError = ({ field }) =>
    fieldErrors[field] ? (
      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
        <AlertCircle className="h-3 w-3 shrink-0" />
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <Camera className="h-8 w-8 text-brand-600" />
            <span className="text-2xl font-bold text-surface-900">ICANON</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-surface-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-surface-500">
            Start selecting your best shots with AI
          </p>
        </div>

        {/* Form card */}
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
              <div>
                <label className="mb-1.5 block text-sm font-medium text-surface-700">
                  First Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="John"
                    className={inputClass("name")}
                  />
                </div>
                <FieldError field="name" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-surface-700">
                  Last Name
                </label>
                <input
                  type="text"
                  name="surname"
                  value={form.surname}
                  onChange={handleChange}
                  required
                  placeholder="Doe"
                  className={inputClass("surname", "px-4")}
                />
                <FieldError field="surname" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className={inputClass("email")}
                />
              </div>
              <FieldError field="email" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">
                Cellphone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
                <input
                  type="tel"
                  name="cellphone"
                  value={form.cellphone}
                  onChange={handleChange}
                  required
                  placeholder="0812345678"
                  className={inputClass("cellphone")}
                />
              </div>
              <FieldError field="cellphone" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className={inputClass("password")}
                />
              </div>
              <FieldError field="password" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className={inputClass("confirmPassword")}
                />
              </div>
              <FieldError field="confirmPassword" />
            </div>
          </div>

          <Button type="submit" className="mt-6 w-full" loading={loading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-surface-500">
          Already have an account?{" "}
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
