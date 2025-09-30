import React from "react";
import { NavLink } from "react-router-dom";

const DoctorSidebar = () => {
  return (
    <div className="w-64 min-h-screen bg-blue-800 text-white flex flex-col">
      <div className="p-5 flex justify-center items-center border-b border-blue-700">
        <h2 className="text-2xl font-bold">Doctor Panel</h2>
      </div>

      <ul className="flex-1 flex flex-col">
        <li>
          <NavLink to="/doctor-panel" end className="block p-4 hover:bg-blue-700 w-full">
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/doctor-panel/appointments" className="block p-4 hover:bg-blue-700 w-full">
            My Appointments
          </NavLink>
        </li>
        <li>
          <NavLink to="/doctor-panel/feedback" className="block p-4 hover:bg-blue-700 w-full">
            Comments & Feedback
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default DoctorSidebar;
