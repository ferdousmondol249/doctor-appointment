import React, { useContext, useEffect, useState } from "react";
import { FaUserMd, FaUsers, FaCalendarCheck, FaCommentDots } from "react-icons/fa";
import { Link } from "react-router-dom";
import { AppContext } from "../Context/AppContex";
import Logo from "../assets/Images/Logo.png"
import { FaEnvelopeOpenText } from "react-icons/fa";
import { FaCalendarAlt } from "react-icons/fa";


function AdminDashboard() {


    const {allDoctor}=useContext(AppContext)

    const[totalPatient, setTotalPatient]=useState(0)
    const[totalAppointment, setAppointment]=useState(0)
    const[totalUnreadMessage, setTotalUnreadMessage]=useState(0)


    const fetchCountPatient=async()=>{
        await fetch("http://127.0.0.1:8000/total-patient")
        .then(res=>res.json())
        .then(data=> setTotalPatient(data.length))
        .catch(err=> console.log(err))


    }

    const fetchTotalAppointmentToday=async()=>{
        await fetch("http://127.0.0.1:8000/todays-appointment")
        .then(res=> res.json())
        .then(data=> setAppointment(data.total))
        .catch(err=> console.log(err))
    }

    const fetchTotalUnseenMessage=async ()=>{
      await fetch("http://127.0.0.1:8000/total-unseen")
      .then(res=> res.json())
      .then(data=>setTotalUnreadMessage(data.total))
      .catch(err=> console.log(err))

    }

 
    useEffect(()=>{
        fetchCountPatient()
        fetchTotalAppointmentToday()
        fetchTotalUnseenMessage()
    }, [])

    // console.log(totalPatient)
    // console.log(totalAppointment)
    //console.log(totalUnreadMessage)

    const [unseen, setUnseen]=useState(0)

    const getTotalUnseenContact=async()=>{
      await fetch("http://127.0.0.1:8000/unseen-message")
      .then(res=> res.json())
      .then(data=> setUnseen(data.total))
      .catch(err=>console.log(err))
  
    }
  
    useEffect(()=>{
      getTotalUnseenContact()
    },[unseen])

    const [isApprove, setIsApprove]=useState(0)

    const fetchNotApprove= async ()=>{

      await fetch("http://127.0.0.1:8000/appointment-not-approve")
      .then(res=> res.json())
      .then(data=> setIsApprove(data.length))
      .catch(err=> console.log(err))

    }

    useEffect(()=>{
      fetchNotApprove()
    }, [isApprove])





  return (
    <div className="p-6">
      {/* Logo + Welcome */}
      <div className="flex items-center gap-4 mb-8">
        <img
          src={Logo} // place your logo inside public folder
          alt="MedPortal Logo"
          className="w-14 h-14 rounded-full border border-purple-600"
        />
        <div>
          <h1 className="text-3xl font-bold text-purple-800">MedPortal Admin</h1>
          <p className="text-gray-600">Welcome back, Admin! 👋</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaUsers className="text-red-500 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Patients</h2>
          <p className="text-gray-500 text-sm">Total:{totalPatient} </p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaUserMd className="text-blue-700 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Doctors</h2>
          <p className="text-gray-500 text-sm">Total: {allDoctor.length}</p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCalendarCheck className="text-purple-700 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Appointments</h2>
          <p className="text-gray-500 text-sm">Today:{totalAppointment}</p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center">
          <FaCommentDots className="text-green-600 text-3xl mb-2" />
          <h2 className="font-bold text-lg">Feedback</h2>
          <p className="text-red-500 bg-white rounded px-2 py-1 text-sm inline-block">
            Unread: {totalUnreadMessage}
          </p>
        </div>


        <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center hover:shadow-lg transition duration-300">
            {/* Icon */}
            <FaEnvelopeOpenText className="text-blue-600 text-3xl mb-2" />

            {/* Title */}
            <h2 className="font-bold text-lg">Contact Messages</h2>

            {/* Unseen count */}
            <p className="text-red-700 opacity-70 rounded-full px-3 py-1 text-sm font-medium mt-2">
              Unseen: {unseen}
            </p>
      </div>



      <div className="bg-white shadow-md rounded-lg p-5 flex flex-col items-center hover:shadow-lg transition duration-300">
        {/* Icon */}
        <FaCalendarAlt className="text-orange-500 text-3xl mb-2" />

        {/* Title */}
        <h2 className="font-bold text-sm">Pending Appointments</h2>

        {/* Pending Count */}
        <p className="text-orange-600  rounded-full px-3 py-1 text-sm font-medium mt-2">
          Pending: {isApprove}
        </p>
    </div>


      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin-panel/add-doctor"
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md text-center transition"
        >
          ➕ Add Doctor
        </Link>
        <Link
          to="/admin-panel/appointments"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md text-center transition"
        >
          📅 View Appointments
        </Link>
        <Link
          to="/admin-panel/add-speciality"
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md text-center transition"
        >
          🩺 Manage Specialities
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboard;
