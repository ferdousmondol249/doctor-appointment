import React, { useContext, useEffect, useState } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { AuthContext } from "../Context/AuthContex";
import { toast } from "react-toastify";

function Contact() {
  const { user } = useContext(AuthContext);

  const [contactData, setContactData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setContactData({ ...contactData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!contactData.name || !contactData.email || !contactData.message) {
      toast.error("All fields are required!");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:8000/contact-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contactData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Message sent successfully!");
        setContactData({
          name: user?.name || "",
          email: user?.email || "",
          message: "",
        });
      } else {
        toast.error(data.message || "Failed to send message");
      }
    } catch (error) {
      toast.error("Something went wrong. Try again later.");
      console.error("Error:", error);
    }
  };

 


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">Contact Us</h1>

      {/* Contact Info Section */}
      <div className="grid md:grid-cols-3 gap-6 w-full max-w-5xl mb-10">
        <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center">
          <Phone className="text-blue-500 w-10 h-10 mb-3" />
          <h2 className="text-lg font-semibold mb-1">Phone</h2>
          <p className="text-gray-600">+880 1234 567 890</p>
        </div>
        <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center">
          <Mail className="text-red-500 w-10 h-10 mb-3" />
          <h2 className="text-lg font-semibold mb-1">Email</h2>
          <p className="text-gray-600">support@medicare.com</p>
        </div>
        <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center">
          <MapPin className="text-green-500 w-10 h-10 mb-3" />
          <h2 className="text-lg font-semibold mb-1">Address</h2>
          <p className="text-gray-600 text-center">
            123 Medical Street, Dhaka, Bangladesh
          </p>
        </div>
      </div>

      {/* Conditional Rendering: Only show form if user is patient */}
      {user && user.role === "patient" && (
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4 text-gray-700">Send us a Message</h2>
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Name Field */}
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={contactData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {/* Email Field */}
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={contactData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {/* Message Field */}
            <textarea
              name="message"
              placeholder="Your Message"
              rows="4"
              value={contactData.message}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            ></textarea>
            {/* Submit Button */}
            <button
              type="submit"
              className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Send Message
            </button>
          </form>
        </div>
      )}
    </div>
  );
}


export default Contact;
