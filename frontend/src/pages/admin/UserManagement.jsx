import { useEffect, useState } from "react";
import { Search, Eye, ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailData, setDetailData] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/users", {
        params: {
          search: search || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
        },
      });
      setUsers(data);
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [statusFilter]);

  const handleToggle = async (u) => {
    try {
      const { data } = await api.put(`/users/${u._id}/toggle-status`);
      toast.success(data.message);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Permanently delete user "${u.name}"?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      toast.success("User deleted.");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed.");
    }
  };

  const viewDetails = async (id) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setDetailData(data);
    } catch {
      toast.error("Could not load user details.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="card p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchUsers();
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user name or email..."
              className="input-field !pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field !w-auto min-w-[140px]"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Deactivated</option>
          </select>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-center">Verified</th>
                <th className="px-4 py-3 text-center">Orders</th>
                <th className="px-4 py-3 text-right">Total Spent</th>
                <th className="px-4 py-3 text-center">Account</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <p className="font-semibold text-slate-800">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="table-cell">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${
                          u.role === "admin"
                            ? "bg-brand-navy text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="table-cell text-center">
                      <StatusBadge status={u.isVerified ? "Verified" : "Unverified"} />
                    </td>
                    <td className="table-cell text-center font-semibold">{u.orderCount}</td>
                    <td className="table-cell text-right font-bold text-slate-800">${u.totalSpent.toFixed(2)}</td>
                    <td className="table-cell text-center">
                      <StatusBadge status={u.isActive ? "Active" : "Inactive"} />
                    </td>
                    <td className="table-cell text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button onClick={() => viewDetails(u._id)} className="btn-primary !px-2.5 !py-1.5 text-xs">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {u.role !== "admin" && (
                          <>
                            <button
                              onClick={() => handleToggle(u)}
                              className={`${
                                u.isActive ? "btn-warning" : "btn-success"
                              } !px-2.5 !py-1.5 text-xs`}
                              title={u.isActive ? "Deactivate user" : "Activate user"}
                            >
                              {u.isActive ? <ShieldOff className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                              {u.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button onClick={() => handleDelete(u)} className="btn-danger !px-2.5 !py-1.5 text-xs">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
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

      <Modal
        open={!!detailData}
        onClose={() => setDetailData(null)}
        title={`User Details — ${detailData?.user?.name || ""}`}
        maxWidth="max-w-xl"
      >
        {detailData && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-semibold text-slate-800">{detailData.user.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-semibold text-slate-800">{detailData.user.phone || "—"}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-semibold text-slate-800">{detailData.user.address || "—"}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-brand-navy">Recent Orders ({detailData.orders.length})</h4>
              {detailData.orders.length === 0 ? (
                <p className="text-xs text-slate-500">This user has not placed any orders yet.</p>
              ) : (
                <div className="space-y-2">
                  {detailData.orders.map((o) => (
                    <div
                      key={o._id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-brand-navy">{o.orderNumber}</span>
                      <span className="text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</span>
                      <span className="font-bold">${o.totalAmount.toFixed(2)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
