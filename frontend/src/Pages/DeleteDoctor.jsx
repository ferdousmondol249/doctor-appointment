import React, { useContext, useMemo, useState } from "react";
import { AppContext } from "../Context/AppContex.jsx";
import { toast } from "react-toastify";

const DeleteDoctor = () => {
  const { allDoctor, setContextDoctors, API } = useContext(AppContext);
  const [q, setQ] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  const filtered = useMemo(() => {
    if (!q.trim()) return allDoctor;
    const term = q.toLowerCase();
    return allDoctor.filter((d) => (d?.name || "").toLowerCase().includes(term));
  }, [q, allDoctor]);

  const onDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm("Are you sure you want to delete this doctor?");
    if (!confirm) return;

    try {
      setLoadingId(id);
      const res = await fetch(`${API}/doctor/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data?.status_code === 200) {
        const next = allDoctor.filter((d) => d._id !== id);
        setContextDoctors(next);
        toast.success("Doctor deleted successfully");
      } else {
        toast.error(data?.detail || data?.message || "Failed to delete doctor");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error while deleting");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h1 className="text-2xl font-semibold">Delete Doctor</h1>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name"
          className="border rounded px-3 py-2 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-purple-600"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-2">Name</th>
              <th className="text-left px-4 py-2">Email</th>
              <th className="text-left px-4 py-2">Speciality</th>
              <th className="text-left px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered?.length ? (
              filtered.map((d) => (
                <tr key={d._id} className="border-t">
                  <td className="px-4 py-2">{d?.name}</td>
                  <td className="px-4 py-2">{d?.email}</td>
                  <td className="px-4 py-2">{d?.speciality}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => onDelete(d._id)}
                      disabled={loadingId === d._id}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded disabled:opacity-60"
                    >
                      {loadingId === d._id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                  No doctors found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeleteDoctor;
