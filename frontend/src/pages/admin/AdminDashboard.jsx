import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";

const BAR_COLORS = {
  Pending: "bg-amber-500",
  Processing: "bg-sky-500",
  Shipped: "bg-blue-600",
  Delivered: "bg-emerald-600",
  Cancelled: "bg-red-600",
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/dashboard/stats");
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-navy border-t-brand-teal" />
      </div>
    );
  }

  if (!data) return <p className="text-sm text-red-600">Failed to load dashboard stats.</p>;

  const { counts, sales, statusBreakdown, lowStockProducts, recentOrders } = data;
  const maxStatusCount = Math.max(...statusBreakdown.map((s) => s.count), 1);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Users</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-navy">{counts.totalUsers}</p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Products</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-navy">{counts.totalProducts}</p>
            </div>
            <div className="rounded-xl bg-brand-teal-light p-3 text-brand-teal-dark">
              <Package className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Orders</p>
              <p className="mt-1 text-2xl font-extrabold text-brand-navy">{counts.totalOrders}</p>
            </div>
            <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Sales</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">${sales.totalRevenue.toFixed(2)}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Avg Order: ${sales.avgOrderValue.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Order Status Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 border-l-4 border-l-amber-500 p-4">
          <Clock className="h-8 w-8 text-amber-500" />
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Orders</p>
            <p className="text-xl font-bold text-slate-800">{counts.pendingOrders}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 border-l-4 border-l-emerald-600 p-4">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold text-slate-500">Completed (Delivered)</p>
            <p className="text-xl font-bold text-slate-800">{counts.deliveredOrders}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 border-l-4 border-l-red-600 p-4">
          <XCircle className="h-8 w-8 text-red-600" />
          <div>
            <p className="text-xs font-semibold text-slate-500">Cancelled Orders</p>
            <p className="text-xl font-bold text-slate-800">{counts.cancelledOrders}</p>
          </div>
        </div>
      </div>

      {/* Middle Section: Order Status Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-brand-navy">Order Status Overview</h2>
            <span className="text-xs text-slate-500">Delivered Sales: ${sales.deliveredRevenue.toFixed(2)}</span>
          </div>
          <div className="space-y-3.5">
            {statusBreakdown.map((item) => {
              const pct = Math.round((item.count / maxStatusCount) * 100);
              return (
                <div key={item.status}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.status}</span>
                    <span className="text-slate-600">{item.count} orders</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[item.status]}`}
                      style={{ width: `${Math.max(pct, item.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-bold text-brand-navy">Low Stock Alerts (&le; 5)</h2>
            </div>
            <Link to="/admin/products" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">All products are well stocked!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full divide-y divide-slate-200">
                <thead className="table-head">
                  <tr>
                    <th className="px-3 py-2">Product</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStockProducts.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-sm font-medium text-slate-800">{p.name}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{p.category?.name || "-"}</td>
                      <td className="px-3 py-2.5 text-right">
                        <StatusBadge status={p.quantity === 0 ? "Out of Stock" : "Low Stock"} />
                        <span className="ml-2 text-xs font-bold text-slate-700">{p.quantity}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-brand-navy">Recent Customer Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
            View All Orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-sm text-slate-500">
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="table-cell font-bold text-brand-navy">{order.orderNumber}</td>
                    <td className="table-cell">
                      <p className="font-medium text-slate-800">{order.user?.name || "N/A"}</p>
                      <p className="text-xs text-slate-500">{order.user?.email || ""}</p>
                    </td>
                    <td className="table-cell text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="table-cell text-right font-bold text-slate-800">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="table-cell text-center">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
