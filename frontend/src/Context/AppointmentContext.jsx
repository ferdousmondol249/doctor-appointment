import React, { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";

export const AppointmentsContext = createContext();

export const AppointmentsProvider = ({ userEmail, children }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = async () => {
    if (!userEmail) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const cached = localStorage.getItem(`myAppointments_${userEmail}`);
      if (cached) {
        setAppointments(JSON.parse(cached));
      }

      const response = await fetch(
        `http://localhost:8000/fetch-my-appointment?user_email=${userEmail}`
      );
      const data = await response.json();
      const list = Array.isArray(data.data) ? data.data : [];
      setAppointments(list);
      localStorage.setItem(`myAppointments_${userEmail}`, JSON.stringify(list));
    } catch (error) {
      toast.error("Failed to load appointments");
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteAppointment = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:8000/cancel-appointment/${id}`,
        { method: "DELETE", headers: { "Content-Type": "application/json" } }
      );
      const data = await response.json();

      if (response.ok) {
        const updated = appointments.filter((appt) => String(appt._id) !== String(id));
        setAppointments(updated);
        localStorage.setItem(`myAppointments_${userEmail}`, JSON.stringify(updated));
        toast.success("Appointment cancelled successfully!");
      } else {
        toast.error(data.detail || "Failed to cancel appointment.");
      }
    } catch {
      toast.error("Something went wrong while cancelling appointment.");
    }
  };

  // Load appointments on mount or whenever userEmail changes
  useEffect(() => {
    loadAppointments();
  }, [userEmail]);

  return (
    <AppointmentsContext.Provider value={{ appointments, loading, loadAppointments, deleteAppointment }}>
      {children}
    </AppointmentsContext.Provider>
  );
};
