import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

export default function CartCheckout() {
  const { cart, updateQty, removeFromCart, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState(user?.address || "");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error("Your cart is empty.");
    setPlacing(true);
    try {
      const payload = {
        items: cart.map((i) => ({ product: i._id, quantity: i.cartQty })),
        shippingAddress,
        contactPhone,
        notes,
      };
      const { data } = await api.post("/orders", payload);
      clearCart();
      toast.success(`Order #${data.orderNumber} placed! Confirmation email sent.`);
      navigate("/user/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not place order.");
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="card py-16 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h3 className="mt-3 text-lg font-bold text-brand-navy">Your Shopping Cart is Empty</h3>
        <p className="mt-1 text-sm text-slate-500">Add products from the catalog to place an order.</p>
        <Link to="/user/products" className="btn-primary mt-5 inline-flex">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Cart Items Table */}
      <div className="card overflow-hidden lg:col-span-2">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-brand-navy">Cart Items ({cart.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-center">Quantity</th>
                <th className="px-4 py-3 text-right">Subtotal</th>
                <th className="px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {cart.map((item) => (
                <tr key={item._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                        <p className="text-xs text-slate-400">Stock: {item.quantity}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell text-right">${item.price.toFixed(2)}</td>
                  <td className="table-cell text-center">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50">
                      <button
                        onClick={() => updateQty(item._id, -1)}
                        className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-l-lg"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.cartQty}</span>
                      <button
                        onClick={() => updateQty(item._id, 1)}
                        className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-r-lg"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="table-cell text-right font-bold text-brand-navy">
                    ${(item.price * item.cartQty).toFixed(2)}
                  </td>
                  <td className="table-cell text-right">
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="btn-danger !p-2"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Checkout Form */}
      <div className="card p-5 h-fit">
        <h2 className="text-base font-bold text-brand-navy border-b border-slate-200 pb-3">Order Summary</h2>
        <div className="my-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span className="text-emerald-600 font-semibold">Free</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-brand-navy">
            <span>Total</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Shipping Address *</label>
            <textarea
              rows="2"
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="House #, Street, City"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Phone *</label>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+92 300 1234567"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Order Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions..."
              className="input-field"
            />
          </div>
          <button type="submit" disabled={placing} className="btn-success w-full !py-2.5">
            <CheckCircle2 className="h-4 w-4" />
            {placing ? "Placing Order..." : "Confirm & Place Order"}
          </button>
        </form>
      </div>
    </div>
  );
}
