import { useState } from "react";
import { Bell, Sliders, Save, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

const STORAGE_KEY = "si_user_settings";

const DEFAULT_SETTINGS = {
  emailOrderUpdates: true,
  emailPromotions: false,
  compactSidebarDefault: false,
  lowStockAlerts: true,
  itemsPerPage: "12",
};

export default function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [savedFlag, setSavedFlag] = useState(false);

  const toggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedFlag(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSavedFlag(true);
    toast.success("Preferences saved successfully!");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        {/* Notifications Card */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Bell className="h-5 w-5 text-brand-teal" />
            <h2 className="text-base font-bold text-brand-navy">Email &amp; Alert Preferences</h2>
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
            <div>
              <p className="text-sm font-semibold text-slate-800">Order Status Emails (SMTP)</p>
              <p className="text-xs text-slate-500">Receive email updates when orders are placed or updated.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailOrderUpdates}
              onChange={() => toggle("emailOrderUpdates")}
              className="h-4 w-4 accent-brand-teal"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
            <div>
              <p className="text-sm font-semibold text-slate-800">Low Stock Dashboard Alerts</p>
              <p className="text-xs text-slate-500">Highlight products with 5 or fewer units remaining.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.lowStockAlerts}
              onChange={() => toggle("lowStockAlerts")}
              className="h-4 w-4 accent-brand-teal"
            />
          </label>
        </div>

        {/* Display Preferences Card */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Sliders className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-brand-navy">Display &amp; Workspace Settings</h2>
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
            <div>
              <p className="text-sm font-semibold text-slate-800">Start with Collapsed Sidebar</p>
              <p className="text-xs text-slate-500">Keep the navigation sidebar compact by default on desktop.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.compactSidebarDefault}
              onChange={() => toggle("compactSidebarDefault")}
              className="h-4 w-4 accent-brand-teal"
            />
          </label>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="text-sm font-semibold text-slate-800">Table Rows Per Page</p>
              <p className="text-xs text-slate-500">Default pagination size for product and order tables.</p>
            </div>
            <select
              value={settings.itemsPerPage}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, itemsPerPage: e.target.value }));
                setSavedFlag(false);
              }}
              className="input-field !w-24"
            >
              <option value="10">10</option>
              <option value="12">12</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-success">
            <Save className="h-4 w-4" /> Save Settings
          </button>
          {savedFlag && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
