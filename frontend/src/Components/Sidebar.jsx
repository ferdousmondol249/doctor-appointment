import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="w-64 min-h-screen bg-purple-800 text-white flex flex-col">
      <div className="p-5 flex justify-center items-center border-b border-purple-700">
        <h2 className="text-2xl font-bold">Admin Panel</h2>
      </div>

      <ul className="flex-1 flex flex-col">
        <li>
          <NavLink
            to="/admin-panel"
            end
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/admin-panel/appointments"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Appointments
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/admin-panel/add-doctor"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Add Doctor
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin-panel/delete-doctor"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Delete Doctor
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/admin-panel/add-speciality"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Add Speciality
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/admin-panel/feedback"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Feedback
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/admin-panel/contact-message"
            className="block p-4 hover:bg-purple-700 w-full"
          >
            Contact Message
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;

