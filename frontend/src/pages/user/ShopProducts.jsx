import { useEffect, useState } from "react";
import { Search, ShoppingCart, Eye } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useCart } from "../../context/CartContext";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";

export default function ShopProducts() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("latest");
  const [selected, setSelected] = useState(null);

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products", {
          params: {
            search: search || undefined,
            category: category !== "all" ? category : undefined,
            sort: sort !== "latest" ? sort : undefined,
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
    fetchCatalog();
  }, [category, sort]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="card p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchCatalog();
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search available products..."
              className="input-field !pl-9"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field !w-auto min-w-[160px]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input-field !w-auto min-w-[150px]"
          >
            <option value="latest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading catalog...</div>
      ) : products.length === 0 ? (
        <div className="card py-16 text-center text-sm text-slate-500">No products match your search.</div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((prod) => {
            const stockLabel =
              prod.quantity === 0 ? "Out of Stock" : prod.quantity <= 5 ? "Low Stock" : "In Stock";
            return (
              <div key={prod._id} className="card flex flex-col overflow-hidden transition hover:shadow-md">
                <div className="relative h-48 bg-slate-100">
                  <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                  <div className="absolute right-3 top-3">
                    <StatusBadge status={stockLabel} />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-brand-teal-dark">
                    {prod.category?.name || "General"}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-brand-navy line-clamp-1">{prod.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 flex-1">{prod.description}</p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-extrabold text-brand-navy">${prod.price.toFixed(2)}</p>
                      <p className="text-[11px] text-slate-400">{prod.quantity} available</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelected(prod)}
                        className="btn-outline !px-2.5 !py-2"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => addToCart(prod, 1)}
                        disabled={prod.quantity === 0}
                        className="btn-primary !px-3.5 !py-2 text-xs"
                      >
                        <ShoppingCart className="h-4 w-4" /> Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name || "Product Details"}>
        {selected && (
          <div className="space-y-4">
            <img
              src={selected.image}
              alt={selected.name}
              className="h-56 w-full rounded-xl border border-slate-200 object-cover"
            />
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-brand-navy-light px-2.5 py-1 text-xs font-bold text-brand-navy">
                {selected.category?.name}
              </span>
              <StatusBadge
                status={
                  selected.quantity === 0 ? "Out of Stock" : selected.quantity <= 5 ? "Low Stock" : "In Stock"
                }
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{selected.description}</p>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Price</p>
                <p className="text-2xl font-extrabold text-brand-navy">${selected.price.toFixed(2)}</p>
              </div>
              <button
                onClick={() => {
                  addToCart(selected, 1);
                  setSelected(null);
                }}
                disabled={selected.quantity === 0}
                className="btn-success"
              >
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
