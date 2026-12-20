import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Download, Upload } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Modal from "../../components/Modal";
import StatusBadge from "../../components/StatusBadge";

const EMPTY_FORM = {
  name: "",
  sku: "",
  description: "",
  price: "",
  quantity: "",
  category: "",
  imageUrl: "",
};

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products", {
          params: {
            search: search || undefined,
            category: categoryFilter !== "all" ? categoryFilter : undefined,
            stock: stockFilter !== "all" ? stockFilter : undefined,
          },
        }),
        api.get("/categories"),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch {
      toast.error("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [categoryFilter, stockFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAll();
  };

  const openAddModal = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || "" });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditing(prod);
    setForm({
      name: prod.name,
      sku: prod.sku || "",
      description: prod.description,
      price: prod.price,
      quantity: prod.quantity,
      category: prod.category?._id || "",
      imageUrl: prod.image || "",
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error("Please select a category first.");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      if (form.sku) fd.append("sku", form.sku);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("quantity", form.quantity);
      fd.append("category", form.category);
      if (imageFile) {
        fd.append("image", imageFile);
      } else if (form.imageUrl) {
        fd.append("imageUrl", form.imageUrl);
      }

      if (editing) {
        await api.put(`/products/${editing._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product updated successfully!");
      } else {
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product added to inventory!");
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from inventory?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted.");
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const exportCsv = () => {
    const headers = ["SKU", "Name", "Category", "Price", "Quantity", "Status"];
    const rows = products.map((p) => [
      p.sku || "",
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category?.name || ""}"`,
      p.price.toFixed(2),
      p.quantity,
      p.quantity === 0 ? "Out of Stock" : p.quantity <= 5 ? "Low Stock" : "In Stock",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStockLabel = (qty) => (qty === 0 ? "Out of Stock" : qty <= 5 ? "Low Stock" : "In Stock");

  return (
    <div className="space-y-5">
      {/* Action & Filter Bar */}
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="input-field !pl-9"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field !w-auto min-w-[150px]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="input-field !w-auto min-w-[140px]"
            >
              <option value="all">All Stock</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock (&le;5)</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
            <button type="submit" className="btn-primary">
              Filter
            </button>
          </form>

          <div className="flex items-center gap-2.5">
            <button onClick={exportCsv} className="btn-outline">
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button onClick={openAddModal} className="btn-success">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-center">Qty</th>
                <th className="px-4 py-3 text-center">Stock Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    No products found. Click &quot;Add Product&quot; to create one.
                  </td>
                </tr>
              ) : (
                products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-11 w-11 rounded-lg border border-slate-200 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate max-w-[220px]">{prod.name}</p>
                          <p className="text-xs text-slate-500 truncate max-w-[220px]">{prod.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell font-mono text-xs text-slate-600">{prod.sku}</td>
                    <td className="table-cell">
                      <span className="rounded-md bg-brand-navy-light px-2.5 py-1 text-xs font-semibold text-brand-navy">
                        {prod.category?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="table-cell text-right font-bold text-slate-800">${prod.price.toFixed(2)}</td>
                    <td className="table-cell text-center font-semibold">{prod.quantity}</td>
                    <td className="table-cell text-center">
                      <StatusBadge status={getStockLabel(prod.quantity)} />
                    </td>
                    <td className="table-cell text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="btn-primary !px-2.5 !py-1.5 text-xs"
                          title="Edit product"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(prod._id, prod.name)}
                          className="btn-danger !px-2.5 !py-1.5 text-xs"
                          title="Delete product"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Product" : "Add New Product"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="Wireless Keyboard"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">SKU (Optional)</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="input-field"
                placeholder="Auto-generated if empty"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
                placeholder="49.99"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Stock Quantity *</label>
              <input
                type="number"
                min="0"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="input-field"
                placeholder="25"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description *</label>
            <textarea
              rows="3"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
              placeholder="Key specifications and details..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Upload Product Image (Cloudinary)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 hover:border-brand-teal hover:bg-brand-teal-light/30">
              <Upload className="h-4 w-4 text-brand-teal" />
              <span>{imageFile ? imageFile.name : "Choose JPG/PNG image (max 5MB)"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Or Paste Image URL</label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="input-field"
              placeholder="https://example.com/product.jpg"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-success">
              {saving ? "Saving..." : editing ? "Update Product" : "Create Product"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
