import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../Context/AuthContex.jsx";
import { AppContext } from "../Context/AppContex.jsx";
import { toast } from "react-toastify";

const DoctorFeedback = () => {
  const { user } = useContext(AuthContext);
  const { API } = useContext(AppContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (!user?.email) return;
        // find doctor id by email
        const resDoc = await fetch(`${API}/doctor-check?email=${encodeURIComponent(user.email)}`);
        const dataDoc = await resDoc.json();
        if (!resDoc.ok || !dataDoc?.isDoctor) {
          setItems([]);
          setLoading(false);
          return;
        }
        const id = dataDoc?.data?._id;
        const res = await fetch(`${API}/doctor-feedback/${id}`);
        const data = await res.json();
        if (res.ok && data?.status_code === 200) {
          setItems(data.data || []);
        } else {
          toast.error(data?.message || "Failed to load feedback");
        }
      } catch (e) {
        console.error(e);
        toast.error("Network error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.email, API]);

  return (
    <div className="p-6 w-full">
      <h1 className="text-2xl font-semibold mb-4">Comments & Feedback</h1>
      {loading ? (
        <p>Loading...</p>
      ) : items?.length ? (
        <div className="space-y-3">
          {items.map((f, idx) => (
            <div key={idx} className="bg-white shadow rounded p-4">
              <div className="text-sm text-gray-500">{f.userEmail}</div>
              <div className="mt-1">{f.message}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-gray-500">No feedback found</div>
      )}
    </div>
  );
};

export default DoctorFeedback;
