import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resending, setResending] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submittedEmail = String(formData.get("email") || "").trim().toLowerCase();
    const submittedPassword = String(formData.get("password") || "");
    setEmail(submittedEmail);
    setPassword(submittedPassword);
    setLoading(true);
    setNeedsVerify(false);
    try {
      const { data } = await api.post("/auth/login", {
        email: submittedEmail,
        password: submittedPassword,
      });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === "admin" ? "/admin/dashboard" : "/user/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed.";
      toast.error(msg);
      if (err.response?.data?.needsVerification) {
        setNeedsVerify(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const { data } = await api.post("/auth/resend-verification", { email });
      toast.success(data.message);
      setNeedsVerify(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resend email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-brand-teal-light/40 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo-full.png" alt="Smart Inventory" className="h-14 w-auto object-contain mb-3" />
          <h2 className="text-2xl font-bold text-brand-navy">Sign In to Your Account</h2>
          <p className="mt-1 text-sm text-slate-500">Access Admin or Customer Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field !pl-10"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field !pl-10"
              />
            </div>
          </div>

          {needsVerify && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Your email is not verified yet.{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-bold underline hover:text-amber-900"
              >
                {resending ? "Sending..." : "Resend verification link"}
              </button>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-navy w-full !py-2.5">
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-brand-teal-dark hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
