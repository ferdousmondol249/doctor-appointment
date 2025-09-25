import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../Context/AppContex";
import { useNavigate } from "react-router-dom";

function RelatedDoctor({ docId, speciality }) {
  const { allDoctor } = useContext(AppContext);
  const [relatedDoctors, setRelatedDoctors] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (speciality && allDoctor.length > 0) {
      const filtered = allDoctor.filter(
        (doc) => doc.speciality === speciality && doc._id !== docId
      );
      setRelatedDoctors(filtered);
    }
  }, [speciality, allDoctor, docId]);

  if (relatedDoctors.length === 0) return <p>No related doctors found.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-6xl mx-auto">
    {relatedDoctors.map((doc) => (
      <div
        key={doc._id}
        onClick={() => navigate(`/appointment/${doc._id}`)}
        className="bg-white rounded-xl shadow p-4 flex flex-col items-center hover:shadow-lg transition cursor-pointer"
      >
        <img
          src={`http://localhost:8000/${doc.image}`}
          alt={doc.name}
          className="w-20 h-20 rounded-full mb-2 object-cover border-2 border-purple-200"
        />
        <span className="text-green-600 text-xs font-semibold mb-1">Available</span>
        <p className="font-bold text-lg">{doc.name}</p>
  
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goToFilter(doc.speciality); }}
          className="text-purple-700 text-sm mb-2 underline-offset-2 hover:underline"
        >
          {doc.speciality}
        </button>
  
        <p className="text-gray-500 text-xs">
          {doc.degree} | {doc.experience}
        </p>
      </div>
    ))}
  </div>
  
  );
}

export default RelatedDoctor;
