import React from 'react'
import { FaUserMd, FaUser, FaEye, FaEyeSlash, FaCalendarAlt } from 'react-icons/fa'

function Feedback({ feedBack = [], fetchFeedBack, title = "Feedback Management" }) {

  const markAsSeen = async (id) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/mark-feedback-seen/${id}`, {
        method: "PATCH",
      });
      if (res.ok) fetchFeedBack();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mt-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">{title}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.isArray(feedBack) && feedBack.map((f, idx) => {
          const id = f._id || String(idx)
          const doctorId = f.doctor_id
          const userLabel = f.userEmail || f.user_email || "Anonymous"
          const message = f.message || ""
          const isSeen = typeof f.isSeen === 'boolean' ? f.isSeen : undefined
          const created = f.createAt || f.createdAt || null
          return (
          <div
            key={id}
            className="bg-white rounded-lg p-4 border border-gray-200 flex flex-col gap-3"
          >
            {/* Doctor & User */}
            <div className="flex flex-col gap-1">
              {doctorId && (
                <span className="text-sm text-black font-medium flex items-center gap-2">
                  <FaUserMd /> Doctor ID: {doctorId}
                </span>
              )}
              <span className="text-sm text-blue-700 font-medium flex items-center gap-2">
                <FaUser /> User: {userLabel}
              </span>
            </div>

            {/* Message */}
            <p className="text-gray-800 bg-gray-50 p-2 rounded border-l-2 border-purple-400">
              {message}
            </p>

            {/* Status */}
            <div className="flex justify-between items-center">
              {isSeen !== undefined && (
                isSeen ? (
                  <span className="text-green-600 font-medium flex items-center gap-1">
                    <FaEye /> Seen
                  </span>
                ) : (
                  <button
                    onClick={() => markAsSeen(id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 flex items-center gap-1 text-sm"
                  >
                    <FaEyeSlash /> Mark as Seen
                  </button>
                )
              )}
              {created && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <FaCalendarAlt /> {new Date(created).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        )})}
      </div>

      {feedBack.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No feedback yet
        </div>
      )}
    </div>
  );
}

export default Feedback;
