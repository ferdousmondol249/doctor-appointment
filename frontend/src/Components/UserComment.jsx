import React, { useCallback, useEffect, useState } from 'react';

function UserComment({ doctor_id, refreshKey = 0 }) {
  const [comment, setComment] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComment = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://127.0.0.1:8000/doctor-feedback/${doctor_id}`);
      const data = await res.json();
      setComment(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [doctor_id]);

  useEffect(() => {
    if (doctor_id) {
      fetchComment();
    }
    // Re-run when refreshKey changes to dynamically refresh list after new feedback
  }, [doctor_id, refreshKey, fetchComment]);

  return (
    <div className="p-6  mx-auto bg-slate-200 shadow-lg rounded-xl">
     

      {/* Loading State */}
      {loading && <p className="text-gray-500 text-center">Loading comments...</p>}

      {/* No Comments */}
      {!loading && comment.length === 0 && (
        <p className="text-gray-500 text-center">No comments available</p>
      )}

      {/* User Comments Section */}
      <div className="space-y-4">
        {comment.map((c, index) => (
          <div
            key={index}
            className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg border hover:shadow-md transition"
          >
            {/* User Avatar */}
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {c.userEmail.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Comment Content */}
            <div>
              <p className="font-semibold text-gray-800">{c.userEmail}</p>
              <p className="text-gray-700 mt-1">{c.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default UserComment;
