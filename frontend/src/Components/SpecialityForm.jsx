import React, { useState } from "react";

export default function AddSpeciality() {
  const [speciality, setSpeciality] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const specialities = [
    "Cardiologist",
    "Dermatologist",
    "Neurologist",
    "Orthopedics",
    "Radiologist",
    "Urologist",
    "Pediatricians",
    "General pysician",
    "Gynecologist"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!speciality || !image) {
      alert("Please select a speciality and upload an image.");
      return;
    }

    const formData = new FormData();
    formData.append("speciality", speciality);
    formData.append("image", image);

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/add-speciality", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        alert("Speciality added successfully!");
        setSpeciality("");
        setImage(null);
      } else {
        alert(data.detail || "Failed to add speciality.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-xl rounded-2xl">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        Add Speciality
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Speciality Dropdown */}
        <div>
          <label className="block mb-2 font-medium text-gray-700">
            Select Speciality
          </label>
          <select
            value={speciality}
            onChange={(e) => setSpeciality(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Select Speciality --</option>
            {specialities.map((spec, index) => (
              <option key={index} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block mb-2 font-medium text-gray-700">
            Upload Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Add Speciality"}
        </button>
      </form>
    </div>
  );
}
