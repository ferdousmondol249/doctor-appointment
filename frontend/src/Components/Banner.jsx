import React, { useContext } from "react";
import { assets } from "../assets/Images/assets";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContex";

function Banner() {
  const navigate = useNavigate();

  const {token}=useContext(AuthContext)


  return (
    <div className="flex flex-col md:flex-row items-center bg-blue-400 rounded-lg px-6 md:px-10 lg:px-20 py-3 md:py-5 mt-4 md:mt-6 gap-2">
      
      {/* Left Side */}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-1 text-white">
        <p className="text-lg md:text-xl lg:text-2xl font-semibold leading-snug">
          Book Appointment
          <br />
          With 100+ Trusted Doctors
        </p>

        <p className="text-xs md:text-sm text-gray-200">
          Browse through our extensive list of trusted doctors...
        </p>

        <div>
      {!token && (
        <button
          onClick={() => navigate('/login')}
          className="mt-2 inline-flex items-center gap-2 bg-yellow-400 text-purple-800 font-semibold px-4 py-2 rounded-full shadow-sm hover:bg-yellow-300 hover:scale-105 transform transition duration-300 text-sm"
        >
          Create Account
        </button>
      )}
    </div>
      </div>

      {/* Right Side */}
      <div className="md:w-1/2 flex justify-center md:justify-end">
        <img
          src={assets.appointment_img}
          alt="appointment"
          className="w-full max-w-[180px] rounded-lg shadow"
        />
      </div>

    </div>
  );
}

export default Banner;
