import React, { useState, useContext } from 'react'
import BmiPanel from '../Components/health/BmiPanel'
import XrayPanel from '../Components/health/XrayPanel'
import SkinPanel from '../Components/health/SkinPanel'
import HealthCalculators from '../Components/health/HealthCalculators'
import { AppContext } from '../Context/AppContex'
import PrescriptionPanel from '../Components/health/PrescriptionPanel'

export default function Healthcare() {
  const { API } = useContext(AppContext)
  const [tab, setTab] = useState('calculators')

  // BMI Save Handler
  const saveBmiRemote = async (h, w) => {
    try {
      const res = await fetch(`${API}/api/health/bmi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ height_cm: h, weight_kg: w })
      })
      const data = await res.json()
      console.log('BMI result', data)
      return data
    } catch (e) {
      console.error('BMI request failed:', e)
    }
  }

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 md:px-6">
      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 bg-white border rounded-xl shadow-sm h-fit">
          <div className="p-4 font-semibold text-gray-800 border-b">🩺 Health Tools</div>
          <nav className="p-2 flex flex-col gap-2">
            <button
              onClick={() => setTab('calculators')}
              className={`w-full text-left px-3 py-2 rounded-lg transition ${
                tab === 'calculators'
                  ? 'bg-purple-600 text-white shadow'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              Health Calculators
            </button>
            <button
              onClick={() => setTab('bmi')}
              className={`w-full text-left px-3 py-2 rounded-lg transition ${
                tab === 'bmi'
                  ? 'bg-purple-600 text-white shadow'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              BMI Calculator
            </button>
            <button
              onClick={() => setTab('xray')}
              className={`w-full text-left px-3 py-2 rounded-lg transition ${
                tab === 'xray'
                  ? 'bg-purple-600 text-white shadow'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              X-ray Analysis
            </button>
            <button
              onClick={() => setTab('skin')}
              className={`w-full text-left px-3 py-2 rounded-lg transition ${
                tab === 'skin'
                  ? 'bg-purple-600 text-white shadow'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              Skin Analysis
            </button>
            <button
              onClick={() => setTab('prescription')}
              className={`w-full text-left px-3 py-2 rounded-lg transition ${
                tab === 'prescription'
                  ? 'bg-purple-600 text-white shadow'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              Prescription Analysis
            </button>
          </nav>
        </aside>
        {/* Main Panel */}
        <main className="flex-1">
          {tab === 'calculators' && <HealthCalculators />}
          {tab === 'bmi' && <BmiPanel saveBmiRemote={saveBmiRemote} />}
          {tab === 'xray' && <XrayPanel />}
          {tab === 'skin' && <SkinPanel />}
          {tab === 'prescription' && <PrescriptionPanel />}
        </main>
      </div>
    </div>
  )
}
