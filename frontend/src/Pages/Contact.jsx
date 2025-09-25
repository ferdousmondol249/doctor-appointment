import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";

function Contact() {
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

      {/* Contact Form Section */}
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-3xl">
        <h2 className="text-2xl font-bold mb-4 text-gray-700">Send us a Message</h2>
        <form className="space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="email"
            placeholder="Your Email"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <textarea
            placeholder="Your Message"
            rows="4"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          ></textarea>
          <button
            type="submit"
            className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export default Contact;
