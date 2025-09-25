import React, { useState } from "react";
import { toast } from "react-toastify";

const DoctorForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    speciality: "",
    degree: "",
    experience: "",
    about: "",
    fees: "",
    address: "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Predefined Specialities
  const specialities = [
    "Cardiologist",
    "Neurologist",
    "Dermatologist",
    "Orthopedic",
    "Pediatrician",
    "Gynecologist",
    "General Physician",
    "Psychiatrist",
  ];

  // Predefined Degrees
  const degrees = [
    "MBBS",
    "FCPS",
    "MD",
    "MS",
    "BDS",
    "PhD",
    "DGO",
    "DM",
  ];

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Image Change
  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.error("Please upload a doctor image");
      return;
    }

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      data.append(key, formData[key]);
    });
    data.append("image", image);
    data.append("role", "doctor");

    try {
      setLoading(true);
      const res = await fetch("http://127.0.0.1:8000/add-doctor", {
        method: "POST",
        body: data,
      });

      const result = await res.json();
      console.log(result)

      if (res.ok) {
        toast.success(result.message || "Doctor added successfully!");
        setFormData({
          name: "",
          email: "",
          speciality: "",
          degree: "",
          experience: "",
          about: "",
          fees: "",
          address: "",
        });
        setImage(null);
      } else {
        toast.error(result.detail || "Failed to add doctor");
      }
    } catch (error) {
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl space-y-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold text-gray-700 text-center">
          Add New Doctor
        </h2>

        {/* Name */}
        <div>
          <label className="block text-gray-600 mb-1">Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
            placeholder="Enter doctor's full name"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-gray-600 mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
            placeholder="Enter doctor's email"
            required
          />
        </div>

        {/* Speciality & Degree with Dropdown */}
        <div className="grid grid-cols-2 gap-4">
          {/* Speciality */}
          <div>
            <label className="block text-gray-600 mb-1">Speciality</label>
            <select
              name="speciality"
              value={formData.speciality}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
              required
            >
              <option value="">Select Speciality</option>
              {specialities.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Degree */}
          <div>
            <label className="block text-gray-600 mb-1">Degree</label>
            <select
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
              required
            >
              <option value="">Select Degree</option>
              {degrees.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Experience & Fees */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 mb-1">Experience (Years)</label>
            <input
              type="number"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
              placeholder="e.g. 5"
              required
            />
          </div>
          <div>
            <label className="block text-gray-600 mb-1">Fees ($)</label>
            <input
              type="number"
              name="fees"
              value={formData.fees}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
              placeholder="e.g. 50"
              required
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-gray-600 mb-1">Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
            placeholder="Clinic address"
            required
          />
        </div>

        {/* About */}
        <div>
          <label className="block text-gray-600 mb-1">About</label>
          <textarea
            name="about"
            value={formData.about}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
            placeholder="Write about the doctor..."
            rows="3"
            required
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-gray-600 mb-1">Upload Doctor Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:ring-blue-300"
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Adding..." : "Add Doctor"}
        </button>
      </form>
    </div>
  );
};

export default DoctorForm;
