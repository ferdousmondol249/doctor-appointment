import { useState } from "react";

function FeedbackForm({ doctorId = "123", userEmail = "user@gmail.com", onFeedbackSent }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!doctorId || !userEmail) {
      setStatus({ type: "error", message: "Missing doctor or user information." });
      return;
    }

    if (!message.trim()) {
      setStatus({ type: "error", message: "Message cannot be empty!" });
      return;
    }

    const formData = new FormData();
    formData.append("doctor_id", doctorId);
    formData.append("user_email", userEmail);
    formData.append("message", message);

    try {
      const res = await fetch("http://127.0.0.1:8000/send-feedback", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (res.ok) {
        setStatus({ type: "success", message: "Feedback sent successfully!" });
        setMessage(""); // reset textarea

        // ✅ Feedback list refresh
        if (onFeedbackSent) onFeedbackSent();
      } else {
        setStatus({ type: "error", message: data.detail || "Failed to send feedback." });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Error sending feedback." });
      console.error(err);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 bg-white shadow rounded-lg">
      <h2 className="text-lg font-bold mb-2">Send Feedback</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          value={userEmail}
          readOnly
          className="p-2 border rounded bg-gray-100 cursor-not-allowed"
        />

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your feedback..."
          className="p-2 border rounded h-24 resize-none focus:ring-2 focus:ring-purple-400"
        />

        <button
          type="submit"
          className="bg-purple-500 text-white p-2 rounded hover:bg-purple-600 transition"
        >
          Send
        </button>
      </form>

      {status.message && (
        <p
          className={`mt-2 text-sm ${
            status.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}

export default FeedbackForm;
