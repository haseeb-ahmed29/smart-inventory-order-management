import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Clock, CheckCircle2, DollarSign, Store, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";

export default function UserDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my-orders")
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pendingCount = orders.filter((o) => ["Pending", "Processing", "Shipped"].includes(o.status)).length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const totalSpent = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-navy to-[#143E6E] p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">Welcome back, {user?.name}!</h2>
            <p className="mt-1 text-sm text-slate-200">
              Browse available inventory, manage your cart, and track all your orders in real time.
            </p>
          </div>
          <Link to="/user/products" className="btn-success !bg-brand-teal hover:!bg-brand-teal-dark">
            <Store className="h-4 w-4" /> Browse Products
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Total Orders</p>
            <p className="mt-1 text-2xl font-extrabold text-brand-navy">{orders.length}</p>
          </div>
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <ShoppingBag className="h-6 w-6" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Active / Pending</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{pendingCount}</p>
          </div>
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <Clock className="h-6 w-6" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Delivered</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">{deliveredCount}</p>
          </div>
          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Total Spent</p>
            <p className="mt-1 text-2xl font-extrabold text-brand-navy">${totalSpent.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-brand-teal-light p-3 text-brand-teal-dark">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-brand-navy">Your Recent Orders</h3>
          <Link to="/user/orders" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
            View Full History <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-center">Items</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-sm text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-sm text-slate-500">
                    You haven&apos;t placed any orders yet.{" "}
                    <Link to="/user/products" className="font-semibold text-blue-600 underline">
                      Start shopping
                    </Link>
                  </td>
                </tr>
              ) : (
                orders.slice(0, 5).map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50">
                    <td className="table-cell font-bold text-brand-navy">{o.orderNumber}</td>
                    <td className="table-cell text-xs text-slate-500">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="table-cell text-center">{o.items.length}</td>
                    <td className="table-cell text-right font-bold">${o.totalAmount.toFixed(2)}</td>
                    <td className="table-cell text-center">
                      <StatusBadge status={o.status} />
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
