import React from 'react';
import { Link } from 'react-router-dom';
import DermatologistIcon from '../assets/Images/Dermatologist.svg';
import NeurologistIcon from '../assets/Images/Neurologist.svg';
import PediatriciansIcon from '../assets/Images/Pediatricians.svg';
import GynecologistIcon from '../assets/Images/Gynecologist.svg';
import GeneralPhysicianIcon from '../assets/Images/General_physician.svg';

const SpecialityMenu = () => {
  console.log("SpecialityMenu is rendering!");
  
  const specialities = [
    { _id: '1', speciality: 'Cardiologist', icon: null },
    { _id: '2', speciality: 'Dermatologist', icon: DermatologistIcon },
    { _id: '3', speciality: 'Neurologist', icon: NeurologistIcon },
    { _id: '4', speciality: 'Orthopedics', icon: null },
    { _id: '5', speciality: 'Radiologist', icon: null },
    { _id: '6', speciality: 'Urologist', icon: null },
    { _id: '7', speciality: 'Pediatricians', icon: PediatriciansIcon },
    { _id: '8', speciality: 'General pysician', icon: GeneralPhysicianIcon },
    { _id: '9', speciality: 'Gynecologist', icon: GynecologistIcon }
  ];

  return (
    <div style={{
      width: '100%',
      backgroundColor: '#f3f4f6',
      padding: '40px 20px',
      margin: '20px 0'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px' }}>
          Find by Speciality
        </h1>
        <p style={{ fontSize: '20px', color: '#6b7280' }}>
          Browse through our medical specialities
        </p>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '24px',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 16px'
      }}>
        {specialities.map((item) => (
          <Link
            key={item._id}
            to={`/doctor/${item.speciality.replace(/\s+/g, '-').toLowerCase()}`}
            style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e5e7eb',
              textDecoration: 'none',
              display: 'block',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
              e.target.style.borderColor = '#3b82f6';
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
              e.target.style.borderColor = '#e5e7eb';
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                backgroundColor: '#3b82f6',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                overflow: 'hidden'
              }}>
                {item.icon ? (
                  <img 
                    src={item.icon} 
                    alt={item.speciality}
                    style={{
                      width: '40px',
                      height: '40px',
                      objectFit: 'contain'
                    }}
                  />
                ) : (
                  <span style={{
                    color: 'white',
                    fontSize: '24px',
                    fontWeight: 'bold'
                  }}>
                    {item.speciality.charAt(0)}
                  </span>
                )}
              </div>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0',
                lineHeight: '1.2'
              }}>
                {item.speciality}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SpecialityMenu;


