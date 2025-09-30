import React, { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../Context/AuthContex";

function ContactMessageShow() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const adminEmail = useMemo(() => user?.email || "", [user]);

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

  const handleReply = (msg) => {
    const to = msg.email;
    const cc = adminEmail; // we can't set "from" in mailto; CC admin as context
    const subject = `Re: Your contact message`;
    const greetingName = msg.name ? msg.name : "there";
    const body = `Hello ${greetingName},\n\n` +
      `Thanks for reaching out.\n\n` +
      `> ${msg.message}\n\n` +
      `Best regards,\n${user?.name || "Admin"}`;

    // Prefer Gmail web compose
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&cc=${encodeURIComponent(cc)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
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
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Contact Messages</h1>
        {adminEmail ? (
          <span className="text-sm text-gray-500">Replying as: <span className="font-semibold">{adminEmail}</span></span>
        ) : (
          <span className="text-sm text-amber-600">Admin email not found. Login required for reply CC.</span>
        )}
      </div>

      {loading && (
        <p className="text-gray-500 text-center">Loading messages...</p>
      )}

      {!loading && messages.length === 0 && (
        <div className="text-center py-20 bg-white rounded-xl border">
          <p className="text-gray-500">No messages available</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className="p-5 bg-white rounded-xl border hover:shadow-lg transition flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-purple-600/90 flex items-center justify-center text-white font-semibold">
                  {(msg.name || msg.email || "?").charAt(0).toUpperCase()}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900">{msg.name || "Unknown"}</p>
                  <span className="text-gray-500 text-sm">{msg.email}</span>
                </div>
                <p className="text-gray-700 mt-1 leading-relaxed">{msg.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${msg.seen ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                {msg.seen ? "Seen" : "Unseen"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleReply(msg)}
                  className="px-3 py-1.5 text-sm rounded-md bg-purple-600 text-white hover:bg-purple-700"
                >
                  Reply
                </button>
                <button
                  onClick={() => toggleSeen(msg._id)}
                  className={`px-3 py-1.5 text-sm rounded-md ${msg.seen ? "bg-gray-200 text-gray-700 hover:bg-gray-300" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                >
                  Mark {msg.seen ? "Unseen" : "Seen"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContactMessageShow;
