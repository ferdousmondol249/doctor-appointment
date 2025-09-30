// pages/Doctor.jsx
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../Context/AppContex";

const slugify = (s) => s.replace(/\s+/g, "-").toLowerCase();
const deslug = (s) => s.replace(/-/g, " ").toLowerCase();

const Doctor = () => {
  const { speciality } = useParams();  
  
  //console.log(speciality)// slug or undefined
  const { allDoctor, API } = useContext(AppContext);  // <- context source of truth
  const navigate = useNavigate();

  // Build unique specialities from doctors (or fetch separately if you prefer)
  const specialities = useMemo(() => {
    const set = new Set();
    allDoctor.forEach((d) => d?.speciality && set.add(d.speciality));
    return Array.from(set);
  }, [allDoctor]);

  const [filterDoc, setFilterDoc] = useState([]);
  const [q, setQ] = useState("");

  // Filter whenever allDoctor or route param changes
  useEffect(() => {
    if (!allDoctor.length) {
      setFilterDoc([]);
      return;
    }
    if (speciality) {
      const wanted = deslug(speciality);
      setFilterDoc(allDoctor.filter((d) => d?.speciality?.toLowerCase() === wanted));
    } else {
      setFilterDoc(allDoctor);
    }
  }, [allDoctor, speciality]);

  // Click handler: toggle same filter -> clear
  const handleFilterClick = (spec) => {
    const specSlug = slugify(spec);
    if (speciality === specSlug) {
      navigate("/doctor"); // deselect filter (show all)
    } else {
      navigate(`/doctor/${specSlug}`);
    }
  };

  const visibleDocs = useMemo(() => {
    if (!q.trim()) return filterDoc;
    const term = q.toLowerCase();
    return filterDoc.filter(d =>
      (d?.name || "").toLowerCase().includes(term) ||
      (d?.speciality || "").toLowerCase().includes(term)
    );
  }, [q, filterDoc]);

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6">
      {/* Sidebar */}
      <div className="w-full md:w-1/4 bg-white rounded-xl shadow p-6 h-fit sticky top-20">
        <h2 className="text-xl font-bold mb-4 text-purple-700">Filter by Speciality</h2>
        <ul className="space-y-3">
          {specialities.map((spec) => {
            const active = speciality === slugify(spec);
            return (
              <li
                key={spec}
                className={`cursor-pointer px-3 py-2 rounded-lg transition ${
                  active ? "bg-purple-200 font-semibold" : "hover:bg-purple-100"
                }`}
                onClick={() => handleFilterClick(spec)}
                onDoubleClick={() => navigate("/doctor")} // double-click clears to all
                title="Double click to clear filter"
              >
                {spec}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Main list */}
      <div className="w-full md:w-3/4">
        {/* Top row: Search bar (centered) */}
        <div className="flex justify-center mb-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or speciality"
            className="w-full sm:w-[28rem] md:w-[32rem] rounded-lg px-4 py-2 border border-purple-300 bg-purple-50 placeholder-purple-400 text-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        {/* Next row: Heading (left aligned) */}
        <h2 className="text-2xl font-bold text-gray-700 mb-4">
          Browse Doctors {speciality ? `(${deslug(speciality)})` : ""}
        </h2>

        {!visibleDocs.length ? (
          <p className="text-gray-500">No doctors available for this speciality.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDocs.map((item) => (
              <div
                key={item._id}
                onClick={() => navigate(`/appointment/${item._id}`)}
                className="bg-white rounded-2xl shadow p-5 flex flex-col items-center hover:shadow-lg transition cursor-pointer"
              >
                <img
                  src={`${API}/${item.image}`}  // same URL rule
                  alt={item.name}
                  className="w-24 h-24 rounded-full mb-3 object-cover border-4 border-purple-200"
                />
                <span className="text-green-600 text-xs font-semibold mb-1">Available</span>
                <p className="font-bold text-lg">{item.name}</p>
                <p className="text-purple-700 text-sm mb-2">{item.speciality}</p>
                <p className="text-gray-500 text-xs mb-3">
                  {item.degree} | {item.experience}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Doctor;
