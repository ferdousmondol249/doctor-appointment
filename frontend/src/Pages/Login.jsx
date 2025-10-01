import React, { useContext, useState } from "react";
import doctorImage from "../assets/Images/doc1.png"; // এখানে doctor image path
import { Link, useNavigate } from "react-router-dom";
import {AuthContext} from '../Context/AuthContex'
import { toast } from 'react-toastify';

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Forgot password moved to dedicated page




  const {login}=useContext(AuthContext)

  const navigate=useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault();
  
    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })  // JSON must match LoginSchema
      });
  
      const data = await response.json();  
  
      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }
  
      console.log("Login success data:", data);
      login(data);
      toast.success("Login successful!");
      const role = data?.user?.role;
      if (role === 'doctor') {
        navigate('/doctor-panel');
      } else if (role === 'admin') {
        navigate('/admin-panel');
      } else {
        navigate('/');
      }
  
    } catch (error) {
      console.error("Error:", error.message);
      toast.error(error.message);
      
    }
  };

  // (reset flow handled in /forgot-password)
  
    

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-100 to-purple-100 p-6">
      <div className="bg-white shadow-xl rounded-2xl flex flex-col md:flex-row w-full max-w-4xl overflow-hidden">
        
        {/* Left side image */}
        <div className="md:w-1/2 hidden md:flex items-center justify-center bg-purple-50">
          <img
            src={doctorImage}
            alt="Doctor"
            className="w-3/4 h-auto object-cover rounded-xl"
          />
        </div>

        {/* Right side form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back!</h2>
          <p className="text-gray-500 mb-6">Login to your MedPortal account</p>

          <form className="flex flex-col gap-4" onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              required
            />

            <button
              type="submit"
              className="mt-4 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold"
            >
              Login
            </button>
          </form>

          {/* Forgot password link to dedicated page */}
          <div className="mt-3">
            <Link to="/forgot-password" className="text-sm text-purple-600 hover:underline">
              Forgot password?
            </Link>
          </div>

          <p className="mt-4 text-gray-500 text-sm">
        Don't have an account?{" "}
        <Link to="/signup" className="text-purple-600 font-semibold hover:underline">
            Create An Account
        </Link>
        </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
