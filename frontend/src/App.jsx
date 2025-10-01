import './App.css'
import { Routes, Route } from 'react-router-dom'
import Home from './Pages/Home'
import Doctor from './Pages/Doctor'
import Contact from './Pages/Contact'
import About from './Pages/About'
import MyProfile from './Pages/MyProfile'
import Login from './Pages/Login'
import MyAppointment from './Pages/MyAppointment'
import Appointment from './Pages/Appointment'
import Navbar from './Components/Navbar'
import SpecialityPage from './Pages/SpecialityPage'
import Signup from './Pages/Signup'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css';
import Healthcare from './Pages/Healthcare'
import React from 'react';
import ForgotPassword from './Pages/ForgotPassword'
import AdminAppointment from './Pages/AdminAppointment'
import Dashboard from './Components/Dashboard'
import DoctorForm from './Components/DoctorForm'
import AddSpeciality from './Components/SpecialityForm'
import Admin from './Pages/Admin'
import ContactMessageShow from './Pages/ContactMessageShow'
import FloatingChatIcon from './Components/FloatingChatIcon'
import AdminFeedback from './Pages/AdminFeedback'
import DeleteDoctor from './Pages/DeleteDoctor'
import DoctorPanel from './Pages/DoctorPanel'
import DoctorAppointments from './Pages/DoctorAppointments'
import DoctorFeedback from './Pages/DoctorFeedback'
import DoctorDashboard from './Components/DoctorDashboard'
import Footer from './Components/Footer'

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false} 
        newestOnTop={false} 
        closeOnClick 
        rtl={false} 
        pauseOnFocusLoss 
        draggable 
        pauseOnHover 
      />

      <main className="flex-1">
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path="/doctor" element={<Doctor />} />        
          <Route path="/doctor/:speciality" element={<Doctor />} />  
          <Route path='/contact' element={<Contact />} />
          <Route path='/about' element={<About />} />
          <Route path='/myprofile' element={<MyProfile />} />
          <Route path='/login' element={<Login />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/appointment' element={<MyAppointment />} />
          <Route path='/appointment/:docId' element={<Appointment />} />
          <Route path='/signup' element={<Signup/>}/>
          <Route path='/healthcare' element={<Healthcare/>}/>

          <Route path='/doctor-panel/*' element={<DoctorPanel/>}>
            <Route index element={<DoctorDashboard/>} />
            <Route path='appointments' element={<DoctorAppointments/>} />
            <Route path='feedback' element={<DoctorFeedback/>} />
          </Route>

          <Route path="/admin-panel/*" element={<Admin />}>
            <Route index element={<Dashboard/>} />
            <Route path="appointments" element={<AdminAppointment />} />
            <Route path="add-doctor" element={<DoctorForm/>} />
            <Route path="delete-doctor" element={<DeleteDoctor/>} />
            <Route path="add-speciality" element={<AddSpeciality/>} />
            <Route path="feedback" element={<AdminFeedback/>} />
            <Route path='contact-message' element={<ContactMessageShow/>}/>
          </Route>
        </Routes>
      </main>

      <FloatingChatIcon/>

      <Footer />
    </div>
  );
}
export default App