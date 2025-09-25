import React, { useContext, useMemo } from "react";
import { AppContext } from "../Context/AppContex";
import { AppointmentsContext } from "../Context/AppointmentContext";

export default function MyAppointment() {
  const { allDoctor = [] } = useContext(AppContext);
  const { appointments, deleteAppointment, loading } = useContext(AppointmentsContext);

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
      };
    });
  }, [appointments, allDoctor]);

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

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
    {appointmentsWithDoctor.map((appt) => (
      <div
        key={appt._id}
        className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
      >
        <div className="flex items-start gap-4">
          {/* avatar */}
          <div className="shrink-0">
            {appt.doctorImage ? (
              <img
                src={`http://localhost:8000/${appt.doctorImage}`}
                alt={appt.doctorName}
                className="h-16 w-16 rounded-xl object-cover ring-2 ring-indigo-100"
                onError={(e) => (e.currentTarget.style.visibility = "hidden")}
              />
            ) : (
              <div className="h-16 w-16 rounded-xl bg-gray-100 ring-2 ring-indigo-100" />
            )}
          </div>

          {/* details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-gray-900">
                  Dr. {appt.doctorName}
                </p>
                {(appt.doctorDegree || appt.doctorExperience) && (
                  <p className="mt-0.5 text-xs text-gray-500">
                    {appt.doctorDegree}
                    {appt.doctorDegree && appt.doctorExperience ? " • " : ""}
                    {appt.doctorExperience}
                  </p>
                )}
              </div>

              {/* speciality badge */}
              {appt.doctorSpeciality && (
                <span className="shrink-0 whitespace-nowrap rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
                  {appt.doctorSpeciality}
                </span>
              )}
            </div>

            {/* date/time */}
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1 text-xs text-gray-700 ring-1 ring-gray-200">
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path strokeWidth="2" d="M12 8v5l3 3" />
              </svg>
              <span className="font-medium">{appt.date}</span>
              <span className="text-gray-400">•</span>
              <span>{appt.time}</span>
            </div>
          </div>
        </div>

        {/* divider */}
        <div className="mt-4 h-px w-full bg-gray-200" />

        {/* actions */}
        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => alert(`Pay ${appt.doctorName}`)}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
          >
            Pay Online
          </button>

          <button
            onClick={() => {
              if (
                window.confirm(
                  `Cancel appointment with Dr. ${appt.doctorName}?`
                )
              ) {
                deleteAppointment(appt._id);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
          >
            Cancel
          </button>
        </div>
      </div>
    ))}
  </div>
</div>
  
  );
}
