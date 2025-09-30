import React from "react";
import { Outlet } from "react-router-dom";
import DoctorSidebar from "../Components/DoctorSidebar";

const DoctorPanel = () => {
  return (
    <div className="flex min-h-screen">
      <DoctorSidebar />
      <main className="flex-1 p-6 bg-gray-100">
        <Outlet />
      </main>
    </div>
  );
};

export default DoctorPanel;
