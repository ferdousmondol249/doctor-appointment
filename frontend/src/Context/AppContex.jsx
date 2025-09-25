// Context/AppContex.jsx
import { createContext, useEffect, useState, useCallback } from "react";

export const AppContext = createContext();

const API = "http://localhost:8000";

const AppContextProvider = ({ children }) => {
  const [allDoctor, setAllDoctor] = useState([]);

  // hydrate from localStorage first
  useEffect(() => {
    const cached = localStorage.getItem("allDoctors");
    if (cached) {
      setAllDoctor(JSON.parse(cached));

    }
  }, []);

  // fetch once (only if we don't have cache yet)
  useEffect(() => {
    if (allDoctor.length) return;
    (async () => {
      try {
        const res = await fetch(`${API}/doctors`);
        const data = await res.json();
        const list = data?.data ?? [];
        setAllDoctor(list);
        localStorage.setItem("allDoctors", JSON.stringify(list));
      } catch (e) {
        console.error("Failed to fetch doctors:", e);
      }
    })();
  }, [allDoctor.length]);

  // if you still want to manually set from components
  const setContextDoctors = useCallback((data) => {
    setAllDoctor(data || []);
    localStorage.setItem("allDoctors", JSON.stringify(data || []));
  }, []);

  return (
    <AppContext.Provider value={{ allDoctor, setContextDoctors, API }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;

