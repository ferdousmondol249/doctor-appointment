import React, { useCallback, useEffect, useState } from "react";
import Feedback from "../Components/Feedback";

function AdminFeedback() {
  const [feedBack, setFeedBack] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeedBack = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("http://127.0.0.1:8000/fetch-feedback");
      if (!res.ok) throw new Error("Failed to fetch feedback");
      const data = await res.json();
      // Backend returns: { status_code, data: [...], message }
      setFeedBack(Array.isArray(data?.data) ? data.data : []);
    } catch (e) {
      setError(e.message || "Failed to load feedback");
      setFeedBack([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedBack();
  }, [fetchFeedBack]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Panel</h1>

      {loading && <p className="text-gray-500">Loading feedback...</p>}
      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {!loading && (
        <Feedback title="Feedback Management" feedBack={feedBack} fetchFeedBack={fetchFeedBack} />
      )}
    </div>
  );
}

export default AdminFeedback;
