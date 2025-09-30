import React, { useState, useRef, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from '../assets/Images/Avatar.png';
import { AuthContext } from "../Context/AuthContex";
import { AppointmentsContext } from "../Context/AppointmentContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownTimeout = useRef(null);

  const { user, token, logout } = useContext(AuthContext);
  const { loadAppointments } = useContext(AppointmentsContext);

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const handleDropdownEnter = () => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setDropdownOpen(true);
  };

  const handleDropdownLeave = () => {
    dropdownTimeout.current = setTimeout(() => setDropdownOpen(false), 150);
  };

  const handleMyAppointment = async (e) => {
    e.preventDefault();
    if (!user?.email) return;
    await loadAppointments();
    navigate("/appointment");
  };

  return (
    <nav className="w-full bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg sticky top-0 z-50">
      <div className="flex justify-between items-center px-6 py-4">
        <Link to="/" className="text-white font-bold text-3xl hover:text-yellow-300">MedPortal</Link>

        <div className="hidden md:flex space-x-6 items-center">
          <Link to="/" className="text-white hover:text-yellow-300">Home</Link>
          <Link to="/doctor" className="text-white hover:text-yellow-300">All Doctors</Link>
          <Link to="/healthcare" className="text-white hover:text-yellow-300">HealthCare</Link>
          <Link to="/about" className="text-white hover:text-yellow-300">About</Link>
          <Link to="/contact" className="text-white hover:text-yellow-300">Contact</Link>

          {token ? (
            <div
              className="relative"
              onMouseEnter={handleDropdownEnter}
              onMouseLeave={handleDropdownLeave}
            >
              <img
                src={user?.image ? `http://localhost:8000/${user.image}` : Avatar}
                alt="profile"
                className="w-10 h-10 rounded-full border-2 border-yellow-400 cursor-pointer"
              />
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-purple-800 rounded-xl shadow-lg overflow-hidden">
                  <div className="px-4 py-2 border-b border-gray-200">
                    <p className="font-semibold text-sm">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>

                  {
                    user && (
                      <>
                        <Link to="/myprofile" className="block px-4 py-2 hover:bg-purple-100">My Profile</Link>
                        {user.role === 'patient' && (
                          <button onClick={handleMyAppointment} className="block px-4 py-2 hover:bg-purple-100">My Appointments</button>
                        )}
                        {user.role === 'doctor' && (
                          <Link to="/doctor-panel" className="block px-4 py-2 hover:bg-purple-100">Doctor Panel</Link>
                        )}
                        {user.role === 'admin' && (
                          <Link to="/admin-panel" className="block px-4 py-2 hover:bg-purple-100">Admin Panel</Link>
                        )}
                      </>
                    )
                  }
                  
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-purple-100 text-red-600">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="px-4 py-2 bg-yellow-400 text-purple-800 rounded-full">Login</Link>
          )}


          
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
