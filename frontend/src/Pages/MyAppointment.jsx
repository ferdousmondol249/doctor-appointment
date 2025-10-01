import React, { useContext, useEffect, useMemo, useState } from "react";
import { AppContext } from "../Context/AppContex";
import { AppointmentsContext } from "../Context/AppointmentContext";

export default function MyAppointment() {
  const { allDoctor = [] } = useContext(AppContext);
  const { appointments, deleteAppointment, loading } = useContext(AppointmentsContext);
  const [tick, setTick] = useState(0); // drives countdown re-render

  // refresh countdown every 60s
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const toDate = (a) => {
    try {
      const t = (a.time || "00:00").padStart(5, "0");
      return new Date(`${a.date}T${t}:00`);
    } catch {
      return new Date(a.date);
    }
  };

  const remainingText = (a) => {
    const now = new Date();
    const dt = toDate(a);
    const ms = dt - now;
    const sign = ms >= 0 ? 1 : -1;
    const abs = Math.abs(ms);
    const mins = Math.floor(abs / 60000);
    const days = Math.floor(mins / (60 * 24));
    const hours = Math.floor((mins % (60 * 24)) / 60);
    const minutes = mins % 60;
    const pad = (n) => String(n).padStart(2, "0");
    const base = `${days}d ${pad(hours)}h ${pad(minutes)}m`;
    return sign >= 0 ? base : `-${base}`;
  };

  const appointmentsWithDoctor = useMemo(() => {
    return (appointments || []).map((appt) => {
      const doctor = allDoctor.find((doc) => String(doc._id) === String(appt.doctor_id));
      return {
        ...appt,
        doctorName: doctor?.name ?? appt.doctorName ?? "Unknown",
        doctorImage: doctor?.image ?? appt.doctorImage ?? "",
        doctorSpeciality: doctor?.speciality ?? appt.doctorSpeciality ?? "",
        doctorDegree: doctor?.degree ?? appt.doctorDegree ?? "",
        doctorExperience: doctor?.experience ?? appt.doctorExperience ?? "",
        _dt: toDate(appt),
      };
    });
  // include tick to update countdown every minute
  }, [appointments, allDoctor, tick]);

  const sorted = useMemo(() => {
    return [...appointmentsWithDoctor].sort((a, b) => a._dt - b._dt);
  }, [appointmentsWithDoctor]);

  if (loading) return <p>Loading appointments…</p>;
  

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 my-10">
  {/* header */}
  <div className="mb-6 flex items-center justify-between">
    <h2 className="text-2xl font-bold tracking-tight text-gray-900">
      My Appointments
    </h2>

    {/* Upcoming count — white text inside a colored badge */}
    <div className="hidden sm:flex items-center">
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-sm font-medium text-white shadow-sm">
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <path
            strokeWidth="2"
            d="M8 2v4M16 2v4M3 10h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
          />
        </svg>
        Upcoming • {appointmentsWithDoctor.length}
      </span>
    </div>
  </div>
  <div className="overflow-x-auto bg-white rounded-xl border">
    <table className="min-w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className="text-left px-4 py-3">Doctor</th>
          <th className="text-left px-4 py-3">Speciality</th>
          <th className="text-left px-4 py-3">Date</th>
          <th className="text-left px-4 py-3">Time</th>
          <th className="text-left px-4 py-3">In</th>
          <th className="text-left px-4 py-3">Status</th>
          <th className="text-left px-4 py-3">Actions</th>
        </tr>
      </thead>
      <tbody>
        {sorted.length ? (
          sorted.map((appt) => (
            <tr key={appt._id} className="border-t">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {appt.doctorImage ? (
                    <img
                      src={`http://localhost:8000/${appt.doctorImage}`}
                      alt={appt.doctorName}
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-indigo-100"
                      onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gray-100 ring-2 ring-indigo-100" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900">Dr. {appt.doctorName}</div>
                    {(appt.doctorDegree || appt.doctorExperience) && (
                      <div className="text-xs text-gray-500">
                        {appt.doctorDegree}
                        {appt.doctorDegree && appt.doctorExperience ? " • " : ""}
                        {appt.doctorExperience}
                      </div>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                {appt.doctorSpeciality ? (
                  <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
                    {appt.doctorSpeciality}
                  </span>
                ) : (
                  "-"
                )}
              </td>
              <td className="px-4 py-3">{appt.date}</td>
              <td className="px-4 py-3">{appt.time}</td>
              <td className="px-4 py-3 font-semibold text-indigo-700">{remainingText(appt)}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${
                    appt.status === "completed"
                      ? "bg-green-50 text-green-700 ring-green-200"
                      : appt.status === "cancelled"
                      ? "bg-gray-100 text-gray-700 ring-gray-300"
                      : "bg-orange-50 text-orange-700 ring-orange-200"
                  }`}
                >
                  {appt.status ? appt.status.charAt(0).toUpperCase() + appt.status.slice(1) : "Pending"}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => alert(`Pay ${appt.doctorName}`)}
                    className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50"
                  >
                    Pay Online
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm(`Cancel appointment with Dr. ${appt.doctorName}?`)) {
                        deleteAppointment(appt._id);
                      }
                    }}
                    disabled={appt.status === "completed" || appt.status === "cancelled" || new Date() > appt._dt}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      appt.status === "completed" || appt.status === "cancelled" || new Date() > appt._dt
                        ? "border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed"
                        : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td className="px-4 py-6 text-center text-gray-500" colSpan="7">No appointments found</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
  </div>

  );
}
