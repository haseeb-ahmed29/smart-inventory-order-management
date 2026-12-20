import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import api from "../../api/axios";

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get(`/auth/verify-email/${token}`);
        setStatus("success");
        setMessage(data.message);
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Invalid or expired verification link.");
      }
    };
    verify();
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <img src="/logo-icon.png" alt="Smart Inventory" className="mx-auto h-14 w-14 mb-4" />
        {status === "loading" && <Loader2 className="mx-auto h-12 w-12 animate-spin text-brand-teal" />}
        {status === "success" && <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />}
        {status === "error" && <XCircle className="mx-auto h-12 w-12 text-red-600" />}
        <h2 className="mt-4 text-xl font-bold text-brand-navy">
          {status === "loading"
            ? "Verifying..."
            : status === "success"
            ? "Email Verified!"
            : "Verification Failed"}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <Link to="/login" className="btn-navy mt-6 inline-flex">
          Proceed to Login
        </Link>
      </div>
    </div>
  );
}
