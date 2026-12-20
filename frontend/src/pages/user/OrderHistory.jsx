import { useEffect, useState } from "react";
import { Eye, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import InvoiceModal from "../../components/InvoiceModal";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/orders/my-orders");
      setOrders(data);
    } catch {
      toast.error("Failed to fetch your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (order) => {
    if (!window.confirm(`Cancel order #${order.orderNumber}?`)) return;
    try {
      await api.put(`/orders/${order._id}/cancel`);
      toast.success("Order cancelled & stock restored.");
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not cancel order.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-center">Items</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-sm text-slate-500">
                    Loading order history...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-sm text-slate-500">
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="table-cell font-bold text-brand-navy">{order.orderNumber}</td>
                    <td className="table-cell text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="table-cell text-center font-medium">{order.items.length}</td>
                    <td className="table-cell text-right font-bold text-slate-800">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="table-cell text-center">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="table-cell text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setSelected(order)}
                          className="btn-primary !px-3 !py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </button>
                        {order.status === "Pending" && (
                          <button
                            onClick={() => handleCancel(order)}
                            className="btn-danger !px-3 !py-1.5 text-xs"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal order={selected} open={!!selected} onClose={() => setSelected(null)} />
    </div>
  );
}
