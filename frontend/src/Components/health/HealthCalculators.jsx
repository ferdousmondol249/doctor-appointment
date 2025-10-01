import React, { useState } from 'react';
import BMICalculator from './calculators/BMICalculator';
import BMRCalculator from './calculators/BMRCalculator';
import CalorieIntakeCalculator from './calculators/CalorieIntakeCalculator';
import BodyFatCalculator from './calculators/BodyFatCalculator';
import IdealWeightCalculator from './calculators/IdealWeightCalculator';
import VisionTest from './calculators/VisionTest';
import PregnancyOvulationCalculator from './calculators/PregnancyOvulationCalculator';

const HealthCalculators = () => {
  const [activeTab, setActiveTab] = useState('bmi');

  const calculators = [
    { id: 'bmi', name: 'BMI Calculator', component: <BMICalculator /> },
    { id: 'bmr', name: 'BMR Calculator', component: <BMRCalculator /> },
    { id: 'calorie', name: 'Calorie Calculator', component: <CalorieIntakeCalculator /> },
    { id: 'bodyfat', name: 'Body Fat %', component: <BodyFatCalculator /> },
    { id: 'idealweight', name: 'Ideal Weight', component: <IdealWeightCalculator /> },
    { id: 'vision', name: 'Vision Test', component: <VisionTest /> },
    { id: 'pregnancy', name: 'Pregnancy & Ovulation', component: <PregnancyOvulationCalculator /> },
  ];

  const activeCalculator = calculators.find(calc => calc.id === activeTab)?.component;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Health Calculators</h1>
      
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 mb-4 overflow-x-auto pb-2">
          {calculators.map((calc) => (
            <button
              key={calc.id}
              onClick={() => setActiveTab(calc.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                activeTab === calc.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {calc.name}
            </button>
          ))}
        </div>
        
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          {activeCalculator || <div>Select a calculator from the tabs above</div>}
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">About These Calculators</h2>
        <p className="text-sm text-gray-600 mb-3">
          These health calculators provide estimates based on standard formulas and should not be used as a substitute for professional medical advice. 
          Always consult with a healthcare provider for accurate health assessments and personalized recommendations.
        </p>
        <p className="text-xs text-gray-500">
          Note: The information provided by these calculators is for educational purposes only and is not intended to diagnose, treat, cure, or prevent any disease.
        </p>
      </div>
    </div>
  );
};

export default HealthCalculators;
