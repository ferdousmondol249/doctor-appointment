// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import Logo from '../assets/Images/Logo.png';

const Footer = () => {
  return (
    <footer className="w-full bg-gradient-to-r text-black py-5 px-6 md:px-20 mt-8 relative">
      
      {/* Top horizontal line */}
      <div className="w-full h-[1px] bg-gray-400 mb-4"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Logo & Description */}
        <div className="flex flex-col items-start">
          <img src={Logo} alt="Logo" className="w-12 h-12 mb-2" />
          <p className="text-black text-sm">
            MedPortal helps you book appointments with trusted doctors easily.
          </p>
        </div>

        {/* Company Links */}
        <div>
          <p className="font-semibold mb-2 underline">COMPANY :</p>
          <ul className="text-black text-sm space-y-1">
            <li><Link to="/" className="hover:text-yellow-300 transition">About Us</Link></li>
            <li><Link to="/" className="hover:text-yellow-300 transition">Careers</Link></li>
            <li><Link to="/" className="hover:text-yellow-300 transition">Blog</Link></li>
            <li><Link to="/" className="hover:text-yellow-300 transition">Contact</Link></li>
          </ul>
        </div>

        {/* Contact Info + Social Icons */}
        <div>
          <p className="font-semibold mb-2 underline">Get in Touch</p>
          <ul className="text-black text-sm space-y-1 mb-2">
            <li>Phone: +880123456789</li>
            <li>Email: info@example.com</li>
            <li>Address: Dhaka, Bangladesh</li>
          </ul>
          <div className="flex gap-4 text-lg text-black">
            <a href="#" className="hover:text-blue-400 transition"><FaFacebook /></a>
            <a href="#" className="hover:text-blue-400 transition"><FaTwitter /></a>
            <a href="#" className="hover:text-blue-400 transition"><FaInstagram /></a>
            <a href="#" className="hover:text-blue-400 transition"><FaLinkedin /></a>
          </div>
        </div>

      </div>

      <div className="text-center text-black text-xs mt-5">
        &copy; {new Date().getFullYear()} MedPortal. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
