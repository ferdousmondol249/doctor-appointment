import React, { useEffect, useMemo, useState, useContext } from "react";
import { AppContext } from "../Context/AppContex.jsx";
import { AuthContext } from "../Context/AuthContex.jsx";

const Bar = ({ label, value, max, color = "#6b21a8" }) => (
  <div className="mb-2">
    <div className="flex justify-between text-sm text-gray-600">
      <span>{label}</span>
      <span>{value}</span>
    </div>
    <div className="h-2 bg-gray-200 rounded">
      <div
        className="h-2 rounded"
        style={{ width: `${max ? Math.round((value / max) * 100) : 0}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

const DoctorDashboard = () => {
  const { API } = useContext(AppContext);
  const { user } = useContext(AuthContext);
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  // Prefer authenticated user's email; fallback to localStorage if not available
  const doctorEmail =
    (user?.email || "").trim() ||
    (localStorage.getItem("doctor_email") || "").trim() ||
    (localStorage.getItem("email") || "").trim();

  // Load doctor basic info (id) via /doctor-check
  useEffect(() => {
    if (!doctorEmail) return;
    (async () => {
      try {
        const res = await fetch(`${API}/doctor-check?email=${encodeURIComponent(doctorEmail)}`);
        const data = await res.json();
        if (res.ok && data?.status_code === 200) {
          setDoctor(data.data || null);
        }
      } catch (e) {
        console.error("Failed to load doctor info", e);
      }
    })();
  }, [API, doctorEmail]);

  // Load appointments for the doctor
  useEffect(() => {
    if (!doctorEmail) return;
    (async () => {
      try {
        const res = await fetch(`${API}/doctor-appointments?doctor_email=${encodeURIComponent(doctorEmail)}`);
        const data = await res.json();
        if (res.ok && data?.status_code === 200) {
          setAppointments(data.data || []);
        }
      } catch (e) {
        console.error("Failed to load doctor appointments", e);
      }
    })();
  }, [API, doctorEmail]);

  // Load feedback by doctor id (if available)
  useEffect(() => {
    if (!doctor?._id) return;
    (async () => {
      try {
        const res = await fetch(`${API}/doctor-feedback/${doctor._id}`);
        const data = await res.json();
        if (res.ok && data?.status_code === 200) {
          setFeedbacks(data.data || []);
        }
      } catch (e) {
        console.error("Failed to load doctor feedback", e);
      }
    })();
  }, [API, doctor?._id]);

  // Helpers
  const today = useMemo(() => new Date(), []);
  const startOfToday = useMemo(() => new Date(today.getFullYear(), today.getMonth(), today.getDate()), [today]);
  const startOfMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth(), 1), [today]);
  const startOfNextMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 1), [today]);
  const startOfWeek = useMemo(() => {
    const d = new Date(startOfToday);
    const diff = d.getDay(); // 0..6 (Sun..Sat)
    d.setDate(d.getDate() - diff);
    return d;
  }, [startOfToday]);

  const next7 = useMemo(() => {
    const d = new Date(startOfToday);
    d.setDate(d.getDate() + 7);
    return d;
  }, [startOfToday]);

  // Parse appointment date/time into Date
  const apptDate = (a) => {
    try {
      return new Date(`${a.date}T${(a.time || "00:00").padStart(5, "0")}:00`);
    } catch {
      return new Date(a.date);
    }
  };

  // Metrics
  const upcomingToday = useMemo(
    () => appointments.filter((a) => a.status === "pending" && apptDate(a) >= startOfToday && apptDate(a) < next7).length,
    [appointments, startOfToday, next7]
  );

  const completedWeekly = useMemo(
    () => appointments.filter((a) => a.status === "completed" && apptDate(a) >= startOfWeek && apptDate(a) < next7).length,
    [appointments, startOfWeek, next7]
  );

  const completedMonthly = useMemo(
    () => appointments.filter((a) => a.status === "completed" && apptDate(a) >= startOfMonth && apptDate(a) < startOfNextMonth).length,
    [appointments, startOfMonth, startOfNextMonth]
  );

  const cancelledTotal = useMemo(
    () => appointments.filter((a) => a.status === "cancelled").length,
    [appointments]
  );

  const patientsThisMonth = useMemo(() => {
    const set = new Set();
    appointments.forEach((a) => {
      const d = apptDate(a);
      if (d >= startOfMonth && d < startOfNextMonth && a.patient?.email) set.add(a.patient.email);
    });
    return set.size;
  }, [appointments, startOfMonth, startOfNextMonth]);

  const returningPatients = useMemo(() => {
    const monthSet = new Set();
    const oldSet = new Set();
    appointments.forEach((a) => {
      const d = apptDate(a);
      const email = a.patient?.email;
      if (!email) return;
      if (d < startOfMonth) oldSet.add(email);
      if (d >= startOfMonth && d < startOfNextMonth) monthSet.add(email);
    });
    let count = 0;
    monthSet.forEach((e) => {
      if (oldSet.has(e)) count += 1;
    });
    return count;
  }, [appointments, startOfMonth, startOfNextMonth]);

  // Sentiment simple split (English + Bangla keywords)
  const positiveWords = useMemo(
    () => [
      // English
      "good", "great", "excellent", "amazing", "helpful", "kind", "best", "positive", "impressive",
      // Bangla (roman + unicode)
      "bhalo", "valo", "uttam", "osadharon", "sahara", "vinoy", "shrestho",
      "ভাল", "ভালো", "উত্তম", "অসাধারণ", "সহায়ক", "সাহায্যকারী", "ভদ্র", "শ্রেষ্ঠ", "দারুন", "দারুণ"
    ],
    []
  );
  const negativeWords = useMemo(
    () => [
      // English
      "bad", "poor", "rude", "worst", "negative", "late", "terrible", "awful",
      // Bangla (roman + unicode)
      "kharap", "baje", "deri", "oshobhidha", "kharap byabohar",
      "খারাপ", "বাজে", "দেরি", "অসভ্য", "অসহযোগিতা", "অসন্তুষ্ট", "ভয়ানক", "ভয়ংকর"
    ],
    []
  );

  const sentiment = useMemo(() => {
    let pos = 0,
      neg = 0;
    feedbacks.forEach((f) => {
      const m = (f?.message || "").toLowerCase();
      const hasPos = positiveWords.some((w) => m.includes(w));
      const hasNeg = negativeWords.some((w) => m.includes(w));
      if (hasPos && !hasNeg) pos += 1;
      else if (hasNeg && !hasPos) neg += 1;
    });
    return { positive: pos, negative: neg };
  }, [feedbacks, positiveWords, negativeWords]);

  const maxStatus = useMemo(
    () => Math.max(1, completedMonthly, completedWeekly, upcomingToday, cancelledTotal),
    [completedMonthly, completedWeekly, upcomingToday, cancelledTotal]
  );

  return (
    <div>
      {!doctorEmail ? (
        <div className="bg-yellow-50 text-yellow-800 p-3 rounded mb-4">
          Please set doctor email in localStorage (key: "doctor_email") to see your dashboard.
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Upcoming Appointments</h3>
          <div className="text-2xl font-bold">{upcomingToday}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Completed Appointments</h3>
          <div className="text-2xl font-bold">{completedWeekly}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Completed Appointments</h3>
          <div className="text-2xl font-bold">{completedMonthly}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Total Patients (This Month)</h3>
          <div className="text-2xl font-bold">{patientsThisMonth}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Old Patients (Returning)</h3>
          <div className="text-2xl font-bold">{returningPatients}</div>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-1">✅ Cancelled Appointments</h3>
          <div className="text-2xl font-bold">{cancelledTotal}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-3">📊 Feedback: Positive vs Negative</h3>
          {sentiment.positive + sentiment.negative ? (
            <>
              <Bar label={`Positive (${sentiment.positive})`} value={sentiment.positive} max={sentiment.positive + sentiment.negative} color="#22c55e" />
              <Bar label={`Negative (${sentiment.negative})`} value={sentiment.negative} max={sentiment.positive + sentiment.negative} color="#ef4444" />
            </>
          ) : (
            <div className="text-gray-500 text-sm">No feedback yet</div>
          )}
        </div>

        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-3">📊 Status Overview</h3>
          <Bar label={`Completed (Weekly) (${completedWeekly})`} value={completedWeekly} max={maxStatus} color="#16a34a" />
          <Bar label={`Upcoming (${upcomingToday})`} value={upcomingToday} max={maxStatus} color="#7c3aed" />
          <Bar label={`Cancelled (${cancelledTotal})`} value={cancelledTotal} max={maxStatus} color="#f59e0b" />
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
