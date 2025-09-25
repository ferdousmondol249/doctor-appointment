import React, { useContext, useRef } from 'react'
import Navbar from '../Components/Navbar'
import Header from '../Components/Header'
import SpecialityMenu from '../Components/SpecialityMenu'
import TopDoctor from '../Components/TopDoctor'
import Banner from '../Components/Banner'
import { AuthContext } from '../Context/AuthContex'



const Home = () => {
    const appointmentRef = useRef(null);

    const {user}=useContext(AuthContext)
    console.log(user)

    const scrollToAppointments = () => {
      appointmentRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    };

  return (
    <div className="scroll-smooth">
      <Header scrollToAppointments={scrollToAppointments} />
      <SpecialityMenu ref={appointmentRef}/>
      <TopDoctor/>
      <Banner/>
      
    </div>
  )
}

export default Home
