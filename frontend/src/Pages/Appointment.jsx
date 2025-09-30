import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../Context/AppContex";
import { AuthContext } from "../Context/AuthContex";
import { toast } from "react-toastify";
import RelatedDoctor from "../Components/ReleatedDoctor";
import { assets } from "../assets/Images/assets";
import FeedbackForm from "../Components/FeedbackForm";
import UserComment from './../Components/UserComment';



function Appointment() {
  const navigate = useNavigate();
  const { docId } = useParams();
  const { allDoctor } = useContext(AppContext);
  const { user } = useContext(AuthContext);

  const [doctorInformation, setDoctorInformation] = useState(null);
  const [loading, setLoading] = useState(true);


  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [commentsRefreshKey, setCommentsRefreshKey] = useState(0);

  // Load doctor info
  useEffect(() => {
    if (allDoctor.length > 0) {
      const doctor = allDoctor.find((doc) => String(doc._id) === String(docId));
      setDoctorInformation(doctor || null);
      setLoading(false);
    }
  }, [allDoctor, docId]);

  if (loading) return <p className="text-center mt-10">Loading doctors...</p>;
  if (!doctorInformation)
    return (
      <div className="text-center mt-10">
        <p className="text-red-600">Doctor not found</p>
      </div>
    );

  // Date constraints
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 7);
  const maxDateStr = maxDate.toISOString().split("T")[0];

  const handleBooking = async () => {
    if (!appointmentDate || !appointmentTime) {
      toast.error("Please select date and time");
      return;
    }
  
    if (!user?.email) {
      toast.error("User email not found");
      return;
    }
  
    const bookingPayload = {
      doctor_id: docId,
      user_email: user.email,
      date: appointmentDate,       // "YYYY-MM-DD"
      time: appointmentTime,       // "HH:MM"
      online_pay: false
    };
  
    try {
      const response = await fetch("http://localhost:8000/my-appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });
  
      if (response.ok) {
        toast.success(
          `Appointment booked with Dr. ${doctorInformation.name} on ${appointmentDate} at ${appointmentTime}`
        );
        navigate('/')
      } else {
        const errorData = await response.json();
        toast.error(errorData.detail || "Something went wrong to book");
      }
    } catch (e) {
      toast.error("Failed to book now : "+ e);
    }
  };
  


  return (
    <div className="max-w-5xl mx-auto my-10 flex flex-col gap-10">
      {/* Doctor Info */}
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10 flex flex-col md:flex-row gap-6">
      <div className="md:w-1/3 flex flex-col justify-center items-center">
          <img
            src={`http://localhost:8000/${doctorInformation.image}`}
            alt={doctorInformation.name}
            className="w-40 h-40 border-4 border-purple-200 object-cover shadow rounded-lg"
          />

          {/* Doctor ID */}
          <h1 className="mt-2 text-gray-700 text-sm font-medium">
            {doctorInformation._id}
          </h1>
      </div>

        <div className="md:w-2/3 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{doctorInformation.name}</h2>
            <img src={assets.verified_icon} alt="Verified" className="w-6 h-6" />
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <p className="text-purple-700 font-medium">{doctorInformation.degree}</p>
            <p className="text-gray-600">{doctorInformation.speciality}</p>
            <button className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm">{doctorInformation.experience}</button>
          </div>

          {/* About Section */}
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2">
              <p className="font-semibold text-gray-700">About</p>
              <img src={assets.info_icon} alt="Info" className="w-5 h-5" />
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">{doctorInformation.about}</p>
          </div>

          <p className="text-gray-600 mt-2">Appointment Fee: ${doctorInformation.fees}</p>

          {user && user.role === 'patient' && (
            <div className="mt-4 flex flex-col md:flex-row gap-4">
              <input
                type="date"
                min={todayStr}
                max={maxDateStr}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <input
                type="time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <button
                onClick={handleBooking}
                className="bg-purple-600 text-white px-5 py-2 rounded-full hover:bg-purple-700 transition"
              >
                Book Now
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related Doctors */}
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Related Doctors</h2>
        <RelatedDoctor docId={doctorInformation._id} speciality={doctorInformation.speciality} />
      </div>


      <div className="mt-8">
        {user && user.role === "patient" && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Leave Feedback</h2>
            <FeedbackForm
              doctorId={doctorInformation._id}
              userEmail={user.email}
              onFeedbackSent={() => setCommentsRefreshKey((k) => k + 1)}
            />
          </div>
        )}
      </div>

      <div>
        <h1 className="text-center text-2xl font-semibold text-gray-800 py-4">
          Comment Section :
        </h1>
        <UserComment doctor_id={docId} refreshKey={commentsRefreshKey} />
      </div>






    </div>
  );
}

export default Appointment;
