import React from "react";
import { Stethoscope, Heart, Hospital } from "lucide-react";

function About() {
  return (
    <div className="bg-white">
      
      <div className="bg-gradient-to-r from-blue-100 to-blue-50 py-16 text-center">
        <h1 className="text-4xl font-bold text-blue-700">About Us</h1>
        <p className="mt-4 text-lg text-gray-600">
          Caring for your health, with compassion and expertise.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 py-12 px-6">
        <div className="flex items-start space-x-4">
          <Stethoscope className="text-blue-600 w-10 h-10" />
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Our Mission</h2>
            <p className="mt-2 text-gray-600">
              To provide seamless healthcare solutions by connecting patients with trusted doctors.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-4">
          <Heart className="text-red-500 w-10 h-10" />
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Our Vision</h2>
            <p className="mt-2 text-gray-600">
              Making healthcare accessible and reliable for everyone, everywhere.
            </p>
          </div>
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="bg-gray-50 py-12">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800">Why Choose Us?</h2>
          <p className="mt-2 text-gray-600">
            Because your health deserves the best care.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="p-6 bg-white rounded-xl shadow">
              <Hospital className="text-green-500 w-10 h-10 mx-auto" />
              <h3 className="mt-4 font-semibold text-lg">24/7 Appointment</h3>
            </div>
            <div className="p-6 bg-white rounded-xl shadow">
              <Stethoscope className="text-blue-600 w-10 h-10 mx-auto" />
              <h3 className="mt-4 font-semibold text-lg">Expert Doctors</h3>
            </div>
            <div className="p-6 bg-white rounded-xl shadow">
              <Heart className="text-red-500 w-10 h-10 mx-auto" />
              <h3 className="mt-4 font-semibold text-lg">Trusted by Patients</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
