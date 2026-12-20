import { Printer } from "lucide-react";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

const STEPS = ["Pending", "Processing", "Shipped", "Delivered"];

export default function InvoiceModal({ order, open, onClose }) {
  if (!order) return null;
  const activeIndex = STEPS.indexOf(order.status);

  return (
    <Modal open={open} onClose={onClose} title={`Order Details — #${order.orderNumber}`} maxWidth="max-w-2xl">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Order Number</p>
            <p className="text-base font-bold text-brand-navy">{order.orderNumber}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <button onClick={() => window.print()} className="btn-outline no-print !py-1.5 !px-3 text-xs">
              <Printer className="h-4 w-4" /> Print Invoice
            </button>
          </div>
        </div>

        {/* Visual Progress Stepper */}
        {order.status !== "Cancelled" && (
          <div className="px-2">
            <div className="flex items-center justify-between">
              {STEPS.map((step, idx) => {
                const done = idx <= activeIndex;
                return (
                  <div key={step} className="flex flex-1 items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          done ? "bg-brand-teal text-white" : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className={`mt-1 text-xs font-medium ${done ? "text-brand-navy" : "text-slate-400"}`}>
                        {step}
                      </span>
                    </div>
                    {idx < STEPS.length - 1 && (
                      <div className={`mx-2 h-1 flex-1 rounded ${idx < activeIndex ? "bg-brand-teal" : "bg-slate-200"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Customer & Shipping Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3.5">
            <p className="text-xs font-semibold uppercase text-slate-500">Customer Info</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{order.user?.name || "Customer"}</p>
            <p className="text-xs text-slate-600">{order.user?.email || ""}</p>
            <p className="text-xs text-slate-600 mt-0.5">Phone: {order.contactPhone}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3.5">
            <p className="text-xs font-semibold uppercase text-slate-500">Shipping Address</p>
            <p className="mt-1 text-sm text-slate-700">{order.shippingAddress}</p>
            {order.notes && <p className="mt-1 text-xs text-slate-500">Note: {order.notes}</p>}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5 text-center">Qty</th>
                <th className="px-4 py-2.5 text-right">Unit Price</th>
                <th className="px-4 py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{item.name}</td>
                  <td className="px-4 py-3 text-center text-sm text-slate-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-right text-sm text-slate-600">${item.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-slate-800">
                    ${(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50">
              <tr>
                <td colSpan="3" className="px-4 py-3 text-right text-sm font-bold text-slate-700">
                  Grand Total
                </td>
                <td className="px-4 py-3 text-right text-base font-extrabold text-brand-navy">
                  ${order.totalAmount.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </Modal>
  );
}
