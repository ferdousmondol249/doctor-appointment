import React, { useContext, useState, useEffect } from "react";
import profilePic from "../assets/Images/doc1.png";
import { FaCamera, FaUser, FaEnvelope, FaLock, FaMapMarkerAlt, FaCheckCircle } from "react-icons/fa";
import { AuthContext } from "../Context/AuthContex"; 
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8000"; 

function MyProfile() {
  const { user } = useContext(AuthContext);

  const [userUpdate, setUser] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    image: "", 
  });

  const [preview, setPreview] = useState(profilePic);
  const [showSuccess, setShowSuccess] = useState(false);

  const toAbsolute = (img) => {
    if (!img) return "";
    if (typeof img !== "string") return "";        
    return img.startsWith("http") ? img : `${API_BASE}/${img.replace(/^\//, "")}`;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      const file = files?.[0];
      setUser((u) => ({ ...u, image: file || "" }));            
      setPreview(file ? URL.createObjectURL(file) : profilePic); 
    } else {
      setUser((u) => ({ ...u, [name]: value }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("id", user._id);
    formData.append("name", userUpdate.name);
    formData.append("email", userUpdate.email);
    formData.append("phone", userUpdate.phone);
    formData.append("address", userUpdate.address);
    if (userUpdate.password) formData.append("up_password", userUpdate.password);
    if (userUpdate.image instanceof File) formData.append("image", userUpdate.image);

    try {
      const response = await fetch("http://localhost:8000/myprofile", {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });

      const data = await response.json();

      console.log(data)

      if (response.ok) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
        // Update local user state & preview
        setUser((prev) => ({
          ...prev,
          name: data.data.name,
          email: data.data.email,
          phone: data.data.phone,
          address: data.data.address,
          image: data.data.image || prev.image,
        }));
        setPreview(data.data.image ? `http://localhost:8000/${data.data.image}` : profilePic);

        navigator('/login')
      } else {
        alert(data.detail || "Update failed");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };


  const navigator=useNavigate()


  useEffect(() => {
    if (!user) return;

    const abs = toAbsolute(user.image);
    setUser((prev) => ({
      ...prev,
      name: user.name || "",
      email: user.email || "",
      address: user.address || "",
      image: abs || "", 
      password: "",
    }));

    setPreview(abs || profilePic);
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-100 to-white flex justify-center items-start py-10">
      <div className="bg-white shadow-2xl rounded-3xl w-full max-w-3xl p-0 overflow-hidden border-t-8 border-purple-400">
        {/* Banner */}
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-32 flex items-center justify-center relative">
          <div className="absolute top-20 left-1/2 -translate-x-1/2">
            <div className="relative">
              <img
                src={preview}
                alt="Profile"
                className="w-32 h-32 object-cover rounded-full border-4 border-white shadow-lg"
              />
              <label className="absolute bottom-2 right-2 bg-purple-600 p-2 rounded-full cursor-pointer hover:bg-purple-700 transition">
                <FaCamera className="text-white text-lg" />
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="pt-20 pb-8 px-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2 text-center">My Profile</h2>
          <span className="block text-center text-gray-500 mb-6">Id : {user?._id}</span>

          {showSuccess && (
            <div className="flex items-center justify-center mb-4 text-green-600 font-semibold gap-2">
              <FaCheckCircle className="text-xl" /> Profile updated!
            </div>
          )}

          <form className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6" onSubmit={handleSave}>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold text-gray-700 flex items-center gap-2">
                <FaUser /> Name
              </label>
              <input
                type="text"
                name="name"
                value={userUpdate.name}
                onChange={handleChange}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 font-semibold text-gray-700 flex items-center gap-2">
                <FaEnvelope /> Email
              </label>
              <input
                type="email"
                name="email"
                value={userUpdate.email}
                onChange={handleChange}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 font-semibold text-gray-700 flex items-center gap-2">
                <FaLock /> New Password
              </label>
              <input
                type="password"
                name="password"
                value={userUpdate.password}
                onChange={handleChange}
                className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>


            {user && user.role === 'patient' && (
                <div className="flex flex-col md:col-span-2">
                  <label className="mb-1 font-semibold text-gray-700 flex items-center gap-2">
                    <FaMapMarkerAlt /> Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={userUpdate.address}
                    onChange={handleChange}
                    className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
              )}


            

            <div className="md:col-span-2">
              <button type="submit" className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-blue-600 transition text-lg shadow">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
