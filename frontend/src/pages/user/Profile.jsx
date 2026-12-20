import { useState } from "react";
import { Save, KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put("/auth/profile", profile);
      updateUser(data.user);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwd.newPassword.length < 6) return toast.error("New password must be at least 6 characters.");
    if (pwd.newPassword !== pwd.confirmPassword) return toast.error("New passwords do not match.");

    setSavingPwd(true);
    try {
      const { data } = await api.put("/auth/change-password", {
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      toast.success(data.message);
      setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Password change failed.");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Personal Information */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-brand-navy border-b border-slate-200 pb-3">
          Personal Information
        </h2>
        <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address (Read-only)</label>
            <input type="email" disabled value={user?.email || ""} className="input-field bg-slate-100 text-slate-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="input-field"
              placeholder="+92 300 1234567"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Shipping Address</label>
            <textarea
              rows="3"
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="input-field"
              placeholder="Your default delivery address"
            />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-success">
            <Save className="h-4 w-4" />
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-brand-navy border-b border-slate-200 pb-3">
          Change Password
        </h2>
        <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Current Password</label>
            <input
              type="password"
              required
              value={pwd.currentPassword}
              onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwd.newPassword}
              onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwd.confirmPassword}
              onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={savingPwd} className="btn-primary">
            <KeyRound className="h-4 w-4" />
            {savingPwd ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
