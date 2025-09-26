import React, { useEffect, useState } from "react";

function ContactMessageShow() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/get-contact-message");
      const data = await res.json();
      setMessages(data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const toggleSeen = async (id) => {
    // optimistic update
    setMessages((prev) =>
      prev.map((msg) =>
        msg._id === id ? { ...msg, seen: !msg.seen } : msg
      )
    );

    try {
      const current = messages.find((m) => m._id === id);
      const nextSeen = current ? !current.seen : true;
      await fetch(`http://127.0.0.1:8000/contact-message/${id}/seen`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seen: nextSeen })
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === id ? { ...msg, seen: !msg.seen } : msg
        )
      );
    }
  };

  return (
    <div className="p-6  mx-auto bg-slate-200 shadow-lg rounded-xl">

      {loading && (
        <p className="text-gray-500 text-center">Loading messages...</p>
      )}

      {!loading && messages.length === 0 && (
        <p className="text-gray-500 text-center">No messages available</p>
      )}

      <div className="space-y-4">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border hover:shadow-md transition"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                  {msg.name?.charAt(0).toUpperCase()}
                </div>
              </div>

              <div>
                <p className="font-semibold text-gray-800">{msg.name || msg.email}</p>
                <p className="text-gray-500 text-sm">{msg.email}</p>
                <p className="text-gray-700 mt-1">{msg.message}</p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 ml-3">
              <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${msg.seen ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                {msg.seen ? "Seen" : "Unseen"}
              </span>
              <button
                onClick={() => toggleSeen(msg._id)}
                className={`text-xs font-medium px-3 py-1  rounded ${msg.seen ? "bg-gray-200 text-gray-700 hover:bg-gray-300" : "bg-blue-600 text-white hover:bg-blue-700"} transition`}
              >
                Mark {msg.seen ? "Unseen" : "Seen"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContactMessageShow;
