import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doctors } from '../assets/Images/assets';

function SpecialityPage() {
  const { speciality } = useParams();
  const formattedSpeciality = speciality.replace(/-/g, ' ');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  const baseList = useMemo(() =>
    doctors.filter(doc => doc.speciality.toLowerCase() === formattedSpeciality.toLowerCase()),
    [formattedSpeciality]
  );

  const list = useMemo(() => {
    let arr = baseList.filter(doc =>
      (doc.name?.toLowerCase().includes(query.toLowerCase()) ||
       doc.degree?.toLowerCase().includes(query.toLowerCase()) ||
       doc.about?.toLowerCase().includes(query.toLowerCase()))
    );
    if (sortBy === 'experience') {
      // Expect formats like "10 years"; extract leading number when possible
      const num = (s) => parseFloat(String(s||'').match(/\d+(?:\.\d+)?/)?.[0] || 0);
      arr = arr.slice().sort((a,b) => num(b.experience) - num(a.experience));
    } else if (sortBy === 'fees_low') {
      arr = arr.slice().sort((a,b) => (a.fees||0) - (b.fees||0));
    } else if (sortBy === 'fees_high') {
      arr = arr.slice().sort((a,b) => (b.fees||0) - (a.fees||0));
    }
    return arr;
  }, [baseList, query, sortBy]);

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-bold">{formattedSpeciality} Doctors</h2>
          <p className="text-sm text-gray-600">Find and compare specialists. Use search and sorting to refine.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, degree, or about..."
            className="border rounded px-3 py-2 text-sm w-full sm:w-72"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded px-3 py-2 text-sm w-full sm:w-48"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="experience">Sort: Experience</option>
            <option value="fees_low">Fees: Low to High</option>
            <option value="fees_high">Fees: High to Low</option>
          </select>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border rounded-lg p-6 text-center text-gray-600">
          No doctors found. Try adjusting search or filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map(doc => (
            <div key={doc._id} className="bg-white rounded-xl border hover:shadow-md transition p-4 flex flex-col">
              <div className="flex items-center gap-3">
                <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-full object-cover border" />
                <div>
                  <h3 className="font-semibold text-gray-900">{doc.name}</h3>
                  <div className="text-xs text-purple-700 font-medium">{doc.speciality}</div>
                  <div className="text-sm text-gray-600">{doc.degree}</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-gray-700 line-clamp-2">{doc.about?.slice(0, 110)}{doc.about && doc.about.length > 110 ? '…' : ''}</div>
              <div className="mt-3 flex items-center justify-between">
                <div className="text-sm text-gray-600">Experience: <span className="font-medium text-gray-800">{doc.experience}</span></div>
                <div className="text-purple-700 font-bold">${doc.fees}</div>
              </div>
              <button className="mt-4 bg-purple-600 text-white text-sm px-3 py-2 rounded hover:bg-purple-700">
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpecialityPage;
