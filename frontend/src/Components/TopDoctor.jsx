// components/TopDoctor.jsx
import { useNavigate } from "react-router-dom";
import { AppContext } from "../Context/AppContex";
import { useContext } from "react";

function TopDoctor() {
  const { allDoctor, API } = useContext(AppContext);
  const navigate = useNavigate();

  const doctors = allDoctor.slice(0, 8);

  const goToDoctor = (id) => navigate(`/appointment/${id}`);

  // If you want click on speciality to open filtered Doctor page
  const goToFilter = (spec) => {
    const specSlug = spec.replace(/\s+/g, "-").toLowerCase();
    navigate(`/doctor/${specSlug}`);
  };

  return (
    <div className="py-12 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-2">Top Doctors to Book</h1>
      <p className="mb-8 text-gray-600">Simply browse through our existing list of trusted doctors...</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-6xl">
        {doctors.map((item) => (
          <div
            key={item._id}
            onClick={() => goToDoctor(item._id)}
            className="bg-white rounded-xl shadow p-4 flex flex-col items-center hover:shadow-lg transition cursor-pointer"
          >
            <img
              src={`${API}/${item.image}`}  // keep URL consistent
              alt={item.name}
              className="w-20 h-20 rounded-full mb-2 object-cover border-2 border-purple-200"
            />
            <span className="text-green-600 text-xs font-semibold mb-1">Available</span>
            <p className="font-bold text-lg">{item.name}</p>

            {/* Make speciality clickable to filtered list */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); goToFilter(item.speciality); }}
              className="text-purple-700 text-sm mb-2 underline-offset-2 hover:underline"
            >
              {item.speciality}
            </button>

            <p className="text-gray-500 text-xs mb-2">
              {item.degree} | {item.experience}
            </p>
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate("/doctor")}
        className="mt-8 px-6 py-2 bg-yellow-400 text-purple-800 font-semibold rounded-full shadow hover:bg-yellow-300 transition"
      >
        More
      </button>
    </div>
  );
}

export default TopDoctor;
