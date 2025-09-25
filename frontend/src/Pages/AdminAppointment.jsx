import React, { useEffect, useState } from "react";

export default function AdminAppointment() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/admin-appointment") 
      .then((res) => res.json())
      .then((data) => {
        setAppointments(data.data || []);
      })
      .catch((err) => console.error("Error fetching appointments:", err));
  }, []);

  console.log(appointments)

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Appointment List
      </h2>

      <div className="space-y-5">
        {appointments.length === 0 ? (
          <p className="text-center text-gray-500">No appointments found.</p>
        ) : (
          appointments.map((item) => (
            <div
              key={item.appointment_id}
              className="bg-white rounded-xl shadow-md p-5 flex flex-col md:flex-row justify-between items-center border border-gray-200 hover:shadow-lg transition duration-300"
            >
              {/* Doctor Info */}
              <div className="flex items-center gap-4 w-full md:w-1/3">
                <img
                  src={`http://127.0.0.1:8000/${item.doctor.image}`}
                  alt={item.doctor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-green-500"
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.doctor.name}
                  </h3>
                  <p className="text-sm text-gray-600">ID: {item.doctor.id}</p>
                  <span className="inline-block bg-green-100 text-green-600 text-xs font-medium px-2 py-1 mt-1 rounded-full">
                    Doctor
                  </span>
                </div>
              </div>

              {/* Appointment Info */}
              <div className="text-center mt-4 md:mt-0">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Date:</span> {item.appointment_date}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Time:</span> {item.appointment_time}
                </p>
                <p
                  className={`text-sm font-medium mt-1 ${
                    item.online_payment ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {item.online_payment ? "Online Payment" : "Cash Payment"}
                </p>
              </div>

              {/* Patient Info */}
              <div className="flex items-center gap-4 w-full md:w-1/3 justify-end mt-4 md:mt-0">
                <div className="text-right">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {item.patient.name}
                  </h3>
                  <p className="text-sm text-gray-600">ID: {item.patient.id}</p>
                  <span className="inline-block bg-blue-100 text-blue-600 text-xs font-medium px-2 py-1 mt-1 rounded-full">
                    Patient
                  </span>
                </div>
                <img
                  src={`http://127.0.0.1:8000/${item.patient.image}`}
                  alt={item.patient.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
