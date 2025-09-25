import React from "react";
import groupProfile from "../assets/Images/group_profiles.png";
import arrowIcon from "../assets/Images/arrow_icon.svg";
import backImage from "../assets/Images/header_img.png";

function Header({ scrollToAppointments }) {
  return (
    <div className="flex flex-col md:flex-row flex-wrap bg-blue-600 rounded-lg px-6 md:px-10 lg:px-20 mt-10">
      {/* Left Side */}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 m-auto md:py-[10vw] md:mb-[-30px]">
        <p className="text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight md:leading-tight lg:leading-tight">
          Book Appointment
          <br />
          With Trusted Doctors
        </p>

        <div className="flex flex-col md:flex-row items-center gap-3 text-white text-sm font-light">
          <img className="w-28" src={groupProfile} alt="" />
          <p>
            Simply browse through our extensive list of trusted doctors,
            <br className="hidden sm:block" />
            schedule your appointment hassle-free
          </p>
        </div>

        <button
          onClick={scrollToAppointments}
          className="inline-flex items-center gap-2 bg-yellow-400 text-purple-800 font-semibold px-4 py-2 rounded shadow hover:bg-yellow-300 transition text-base mt-2 w-fit"
        >
          Book Appointment
          <img src={arrowIcon} alt="" className="w-4 h-4" />
        </button>
      </div>

      {/* Right Side */}
      <div className="md:w-1/2 relative">
        <img
          className="w-full md:absolute bottom-0 h-auto rounded-lg"
          src={backImage}
          alt=""
        />
      </div>
    </div>
  );
}

export default Header;
