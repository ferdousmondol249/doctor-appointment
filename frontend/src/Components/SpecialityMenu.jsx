import React, { forwardRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SpecialityMenu = forwardRef((props, ref) => {
  const [specialities, setSpecialities] = useState([]);

  useEffect(() => {
    const fetchSpecialities = async () => {
      try {
        const response = await fetch('http://localhost:8000/fetch-speciality');
        const data = await response.json();
        setSpecialities(data.data || []);
      } catch (err) {
        console.error("Failed to fetch specialities:", err);
      }
    };
    fetchSpecialities();
  }, []);

  return (
    <div ref={ref} className='flex flex-col items-center gap-4 py-16 text-gray-800' id='speciality'>
      <h1 className='text-2xl font-bold mb-2'>Find by Speciality</h1>
      <p className='mb-6'>Simply browse through our existing list</p>
      <div className='grid grid-cols-2 md:grid-cols-3 gap-6'>
        {specialities.map((item) => (
          <Link
            key={item._id}
            to={`/doctor/${item.speciality.replace(/\s+/g, '-').toLowerCase()}`}
            className='flex flex-col items-center bg-white rounded-lg shadow p-4 hover:bg-purple-100 transition cursor-pointer min-w-[120px]'
          >
            <img
              src={`http://localhost:8000/${item.image}`}
              alt={item.speciality}
              className='w-16 h-16 mb-2 object-cover'
            />
            <span className='font-medium text-center'>{item.speciality}</span>
          </Link>
        ))}
      </div>
    </div>
  );
});

export default SpecialityMenu;


