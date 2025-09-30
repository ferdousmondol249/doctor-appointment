import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import DoctorSidebar from "../Components/DoctorSidebar";
import DoctorDashboard from "../Components/DoctorDashboard";

const DoctorPanel = () => {
  const location = useLocation();
  const isRoot = location.pathname === "/doctor-panel";
  return (
    <div className="flex min-h-screen">
      <DoctorSidebar />
      <main className="flex-1 p-6 bg-gray-100">
        {isRoot && <DoctorDashboard />}
        <Outlet />
      </main>
    </div>
  );
};

export default DoctorPanel;
