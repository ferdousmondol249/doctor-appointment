import React, { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../Context/AuthContex.jsx";
import { AppContext } from "../Context/AppContex.jsx";
import { toast } from "react-toastify";

const DoctorAppointments = () => {
  const { user } = useContext(AuthContext);
  const { API } = useContext(AppContext);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        if (!user?.email) return;
        const res = await fetch(`${API}/doctor-appointments?doctor_email=${encodeURIComponent(user.email)}`);
        const data = await res.json();
        if (res.ok && data?.status_code === 200) {
          setItems(data.data || []);
        } else {
          toast.error(data?.message || "Failed to load appointments");
        }
      } catch (e) {
        console.error(e);
        toast.error("Network error");
      }
    };
    load();
  }, [user?.email, API]);

  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    const term = q.toLowerCase();
    return items.filter((it) => {
      const name = it?.patient?.name || "";
      return name.toLowerCase().includes(term);
    });
  }, [q, items]);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const res = await fetch(`${API}/appointment-status/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data?.status_code === 200) {
        setItems((prev) => prev.map((p) => (p._id === id ? { ...p, status } : p)));
        toast.success("Status updated");
      } else {
        toast.error(data?.message || data?.detail || "Failed to update");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h1 className="text-2xl font-semibold">My Appointments</h1>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search patient by name"
          className="border rounded px-3 py-2 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-2">Date</th>
              <th className="text-left px-4 py-2">Time</th>
              <th className="text-left px-4 py-2">Patient</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-left px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered?.length ? (
              filtered.map((it) => (
                <tr key={it._id} className="border-t">
                  <td className="px-4 py-2">{it.date}</td>
                  <td className="px-4 py-2">{it.time}</td>
                  <td className="px-4 py-2">{it?.patient?.name || "-"}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-1 rounded text-white ${
                      it.status === "completed" ? "bg-green-600" : it.status === "cancelled" ? "bg-gray-500" : "bg-orange-500"
                    }`}>
                      {it.status || "pending"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <select
                      className="border rounded px-2 py-1"
                      value={it.status || "pending"}
                      disabled={updatingId === it._id}
                      onChange={(e) => updateStatus(it._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                  No appointments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DoctorAppointments;
