import { useEffect, useState } from "react";
import { Search, Eye, Download } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import InvoiceModal from "../../components/InvoiceModal";

const STATUS_TABS = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const TAB_ACTIVE_COLORS = {
  All: "bg-brand-navy text-white",
  Pending: "bg-amber-500 text-white",
  Processing: "bg-sky-600 text-white",
  Shipped: "bg-blue-600 text-white",
  Delivered: "bg-emerald-600 text-white",
  Cancelled: "bg-red-600 text-white",
};

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/orders", {
        params: {
          status: statusFilter !== "All" ? statusFilter : undefined,
          search: search || undefined,
        },
      });
      setOrders(data);
    } catch {
      toast.error("Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      toast.success(`Order updated to ${newStatus} & customer notified via email.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  const exportCsv = () => {
    const headers = ["Order Number", "Customer", "Email", "Items", "Total", "Status", "Date"];
    const rows = orders.map((o) => [
      o.orderNumber,
      `"${o.user?.name || ""}"`,
      o.user?.email || "",
      o.items.length,
      o.totalAmount.toFixed(2),
      o.status,
      new Date(o.createdAt).toLocaleDateString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customer-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Status Tabs + Search */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? TAB_ACTIVE_COLORS[tab]
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOrders();
            }}
            className="flex flex-1 min-w-[220px] gap-2"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order #, customer name or email..."
                className="input-field !pl-9"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          <button onClick={exportCsv} className="btn-outline">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3 text-center">Items</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Current Status</th>
                <th className="px-4 py-3">Update Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <p className="font-bold text-brand-navy">{order.orderNumber}</p>
                      <p className="text-[11px] text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="table-cell">
                      <p className="font-semibold text-slate-800">{order.user?.name || "Deleted User"}</p>
                      <p className="text-xs text-slate-500">{order.user?.email || ""}</p>
                    </td>
                    <td className="table-cell text-center font-medium">{order.items.length}</td>
                    <td className="table-cell text-right font-bold text-slate-800">${order.totalAmount.toFixed(2)}</td>
                    <td className="table-cell text-center">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="table-cell">
                      <select
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-teal focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="btn-primary !px-3 !py-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal order={selectedOrder} open={!!selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
