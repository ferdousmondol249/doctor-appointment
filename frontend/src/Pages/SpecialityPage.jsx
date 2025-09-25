import React from 'react';
import { useParams } from 'react-router-dom';
import { doctors } from '../assets/Images/assets';

function SpecialityPage() {
  const { speciality } = useParams();
  const formattedSpeciality = speciality.replace(/-/g, ' ');
  const filteredDoctors = doctors.filter(doc => doc.speciality.toLowerCase() === formattedSpeciality.toLowerCase());

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">{formattedSpeciality} Doctors</h2>
      {filteredDoctors.length === 0 ? (
        <p>No doctors found for this specialty.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map(doc => (
            <div key={doc._id} className="bg-white rounded-lg shadow p-4 flex flex-col items-center">
              <img src={doc.image} alt={doc.name} className="w-20 h-20 rounded-full mb-2" />
              <h3 className="font-semibold">{doc.name}</h3>
              <p className="text-sm text-gray-600">{doc.degree} | {doc.experience}</p>
              <p className="text-sm text-gray-700 mt-1">{doc.about.slice(0, 60)}...</p>
              <p className="text-purple-700 font-bold mt-2">${doc.fees}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpecialityPage;
