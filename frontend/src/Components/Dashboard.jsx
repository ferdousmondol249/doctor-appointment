import React, { useContext, useEffect, useState } from "react";
import {
  FaUserMd,
  FaUsers,
  FaCalendarCheck,
  FaCommentDots,
  FaEnvelopeOpenText,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { AppContext } from "../Context/AppContex";
import Logo from "../assets/Images/Logo.png";
import AdminCharts from "./AdminCharts";

function AdminDashboard() {
  const { allDoctor } = useContext(AppContext);

  const [totalPatient, setTotalPatient] = useState(0);
  const [totalAppointment, setAppointment] = useState(0);
  const [totalUnreadMessage, setTotalUnreadMessage] = useState(0);
  const [unseen, setUnseen] = useState(0);
  const [isApprove, setIsApprove] = useState(0);

  const [overview, setOverview] = useState({
    upcomingAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
  });

  const fetchCountPatient = async () => {
    await fetch("http://127.0.0.1:8000/total-patient")
      .then((res) => res.json())
      .then((data) => setTotalPatient(data.length))
      .catch((err) => console.log(err));
  };

  const fetchTotalAppointmentToday = async () => {
    await fetch("http://127.0.0.1:8000/todays-appointment")
      .then((res) => res.json())
      .then((data) => setAppointment(data.total))
      .catch((err) => console.log(err));
  };

  const fetchTotalUnseenMessage = async () => {
    await fetch("http://127.0.0.1:8000/total-unseen")
      .then((res) => res.json())
      .then((data) => setTotalUnreadMessage(data.total))
      .catch((err) => console.log(err));
  };

  const getTotalUnseenContact = async () => {
    await fetch("http://127.0.0.1:8000/unseen-message")
      .then((res) => res.json())
      .catch((err) => console.log(err));
  };

  const fetchNotApprove = async () => {
    await fetch("http://127.0.0.1:8000/appointment-not-approve")
      .then((res) => res.json())
      .then((data) => setIsApprove(data.length))
      .catch((err) => console.log(err));
  };

  const fetchAdminOverview = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/admin/overview");
      const data = await res.json();
      if (res.ok && data?.status_code === 200) {
        setOverview(data.data || overview);
      }
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchCountPatient();
    fetchTotalAppointmentToday();
    fetchTotalUnseenMessage();
    fetchAdminOverview();
  }, []);

  useEffect(() => {
    getTotalUnseenContact();
  }, [unseen]);

  useEffect(() => {
    fetchNotApprove();
  }, [isApprove]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <img
          src={Logo}
          alt="MedPortal Logo"
          className="w-14 h-14 rounded-full border border-purple-600"
        />
        <div>
          <h1 className="text-3xl font-bold text-purple-800">
            MedPortal Admin
          </h1>
          <p className="text-gray-600">Welcome back, Admin! 👋</p>
        </div>
      </div>

      {/* Row 1: Appointment Overview (4 cards) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCheckCircle className="text-green-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Completed</h2>
          <p className="text-gray-500 text-sm">
            Total: {overview.completedAppointments}
          </p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCalendarAlt className="text-blue-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Upcoming</h2>
          <p className="text-gray-500 text-sm">
            Total: {overview.upcomingAppointments}
          </p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaClock className="text-orange-500 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Pending</h2>
          <p className="text-gray-500 text-sm">
            Total: {overview.pendingAppointments}
          </p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCalendarCheck className="text-purple-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Today’s Appointments</h2>
          <p className="text-gray-500 text-sm">Total: {totalAppointment}</p>
        </div>
      </div>

      {/* Row 2: Summary (4 cards) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaUsers className="text-red-500 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Patients</h2>
          <p className="text-gray-500 text-sm">Total: {totalPatient}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaUserMd className="text-blue-700 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Doctors</h2>
          <p className="text-gray-500 text-sm">Total: {allDoctor.length}</p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCommentDots className="text-green-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Feedback</h2>
          <p className="text-red-500 rounded px-2 py-1 text-sm">
            Unread: {totalUnreadMessage}
          </p>
        </div>
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaEnvelopeOpenText className="text-blue-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Contact Messages</h2>
          <p className="text-red-700 rounded px-3 py-1 text-sm">
            Unseen: {unseen}
          </p>
        </div>
      </div>

      {/* Row 3: Pending (single card, not full width) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCalendarAlt className="text-orange-500 text-3xl mb-2" />
          <h2 className="font-bold text-sm">Pending Appointments</h2>
          <p className="text-orange-600 rounded-full px-3 py-1 text-sm">
            Pending: {isApprove}
          </p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaUsers className="text-purple-600 text-3xl mb-2" />
          <h2 className="font-bold text-sm">New Patients (This Month)</h2>
          <p className="text-gray-500 text-sm">Total: {overview?.newPatientsThisMonth ?? 0}</p>
        </div>
      </div>


      

      {/* Charts */}
      <AdminCharts />

      {/* Quick Actions (Buttons under Chart) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Link
          to="/admin-panel/add-doctor"
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-5 px-6 rounded-lg shadow-md text-center transition"
        >
          Add Doctor
        </Link>
        <Link
          to="/admin-panel/appointments"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 px-6 rounded-lg shadow-md text-center transition"
        >
          View Appointments
        </Link>
        <Link
          to="/admin-panel/add-speciality"
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-5 px-6 rounded-lg shadow-md text-center transition"
        >
          Manage Specialities
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboard;
