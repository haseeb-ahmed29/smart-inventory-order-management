import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Store,
  ShoppingCart,
  ClipboardList,
  UserCircle,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import SpicyRadioNav from "./SpicyRadioNav";

const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/profile", label: "My Profile", icon: UserCircle },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

const USER_NAV = [
  { to: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/user/products", label: "Browse Products", icon: Store },
  { to: "/user/cart", label: "Shopping Cart", icon: ShoppingCart, showBadge: true },
  { to: "/user/orders", label: "Order History", icon: ClipboardList },
  { to: "/user/profile", label: "My Profile", icon: UserCircle },
  { to: "/user/settings", label: "Settings", icon: SettingsIcon },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;

  const currentNav = navItems.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = currentNav ? currentNav.label : isAdmin ? "Admin Panel" : "User Panel";

  const showSpicySwitcher =
    location.pathname.includes("/dashboard") ||
    location.pathname.includes("/profile") ||
    location.pathname.includes("/settings");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="mt-4 flex-1 space-y-1 px-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-brand-navy text-white shadow-sm"
                  : "text-slate-600 hover:bg-brand-navy-light hover:text-brand-navy"
              } ${collapsed && !isMobile ? "justify-center px-2" : ""}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive ? "text-brand-teal" : "text-slate-500 group-hover:text-brand-navy"
                  }`}
                />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                {item.showBadge && cartCount > 0 && (
                  <span
                    className={`${
                      collapsed && !isMobile
                        ? "absolute -right-1 -top-1 h-5 min-w-[20px] px-1"
                        : "ml-auto px-2 py-0.5"
                    } inline-flex items-center justify-center rounded-full bg-brand-teal text-[11px] font-bold text-white`}
                  >
                    {cartCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-3">
          <div className={`flex items-center overflow-hidden ${collapsed ? "mx-auto" : "px-1"}`}>
            {collapsed ? (
              <img src="/logo-icon.png" alt="Smart Inventory" className="h-9 w-9 object-contain" />
            ) : (
              <img src="/logo-full.png" alt="Smart Inventory" className="h-10 w-auto object-contain" />
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-brand-navy"
              title="Collapse sidebar"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              onClick={() => setCollapsed(false)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-brand-navy"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="px-4 pt-3">
          {!collapsed && (
            <span className="inline-block rounded-md bg-brand-teal-light px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-teal-dark">
              {isAdmin ? "Admin Panel" : "Customer Portal"}
            </span>
          )}
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-slate-200 p-3">
          <button
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <img src="/logo-full.png" alt="Smart Inventory" className="h-9 w-auto object-contain" />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 pt-3">
              <span className="inline-block rounded-md bg-brand-teal-light px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-teal-dark">
                {isAdmin ? "Admin Panel" : "Customer Portal"}
              </span>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-slate-200 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-brand-navy sm:text-xl">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <button
                onClick={() => navigate("/user/cart")}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-brand-navy"
                title="View Cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-teal px-1 text-[11px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-navy text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-500 capitalize leading-tight">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {showSpicySwitcher && (
            <div className="no-print mb-8 flex justify-start sm:justify-end">
              <SpicyRadioNav />
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
