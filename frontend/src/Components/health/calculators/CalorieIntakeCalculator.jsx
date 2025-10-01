import React, { useState, useEffect } from 'react';

const CalorieIntakeCalculator = () => {
  const [formData, setFormData] = useState({
    bmr: '',
    activityLevel: 'moderate',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBMRCalculator, setShowBMRCalculator] = useState(false);
  const [bmrFromBMRCalc, setBmrFromBMRCalc] = useState(null);

  // Listen for BMR updates from BMR calculator
  useEffect(() => {
    const handleBMRUpdate = (event) => {
      if (event.detail && event.detail.bmr) {
        setFormData(prev => ({
          ...prev,
          bmr: event.detail.bmr.toString()
        }));
        setBmrFromBMRCalc(event.detail.bmr);
      }
    };

    window.addEventListener('bmrCalculated', handleBMRUpdate);
    return () => {
      window.removeEventListener('bmrCalculated', handleBMRUpdate);
    };
  }, []);

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
    { value: 'light', label: 'Lightly active (light exercise 1-3 days/week)' },
    { value: 'moderate', label: 'Moderately active (moderate exercise 3-5 days/week)' },
    { value: 'active', label: 'Very active (hard exercise 6-7 days/week)' },
    { value: 'very_active', label: 'Extra active (very hard exercise & physical job)' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateCalories = async (e) => {
    e.preventDefault();
    
    if (!formData.bmr) {
      setError('Please enter your BMR');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const API_BASE = import.meta?.env?.VITE_API_URL ?? 'http://127.0.0.1:8000';
      const response = await fetch(`${API_BASE}/api/health/calculators/calorie-intake`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bmr: parseFloat(formData.bmr),
          activity_level: formData.activityLevel
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to calculate calorie needs');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate calorie needs');
    } finally {
      setLoading(false);
    }
  };

  const toggleBMRCalculator = () => {
    setShowBMRCalculator(!showBMRCalculator);
  };

  // Calculate calorie goals based on maintenance
  const getCalorieGoals = (maintenance) => ({
    mildLoss: Math.round(maintenance * 0.9), // 10% deficit
    weightLoss: Math.round(maintenance * 0.8), // 20% deficit
    mildGain: Math.round(maintenance * 1.1), // 10% surplus
    weightGain: Math.round(maintenance * 1.2), // 20% surplus
  });

  const goals = result ? getCalorieGoals(result.maintenance_calories) : null;

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Calorie Intake Calculator</h2>
      <p className="text-sm text-gray-600 mb-4">
        Calculate your daily calorie needs based on your BMR and activity level.
      </p>
      
      <form onSubmit={calculateCalories} className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-gray-700">
              Your BMR (Basal Metabolic Rate)
            </label>
            {!showBMRCalculator && (
              <button
                type="button"
                onClick={toggleBMRCalculator}
                className="text-xs text-blue-600 hover:underline"
              >
                {bmrFromBMRCalc ? 'Update BMR' : 'Calculate BMR'}
              </button>
            )}
          </div>
          
          {showBMRCalculator ? (
            <div className="mb-4 p-3 bg-gray-50 rounded border">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium">BMR Calculator</h4>
                <button
                  type="button"
                  onClick={toggleBMRCalculator}
                  className="text-xs text-gray-500"
                >
                  Close
                </button>
              </div>
              <BMRCalculatorMini onClose={toggleBMRCalculator} />
            </div>
          ) : (
            <input
              type="number"
              name="bmr"
              value={formData.bmr}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="Enter your BMR"
              min="0"
              step="1"
            />
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Activity Level
          </label>
          <select
            name="activityLevel"
            value={formData.activityLevel}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          >
            {activityLevels.map(level => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? 'Calculating...' : 'Calculate Calorie Needs'}
        </button>
      </form>
      
      {error && (
        <div className="mt-4 p-2 text-red-600 bg-red-100 rounded">
          {error}
        </div>
      )}
      
      {result && (
        <div className="mt-6 space-y-4">
          <div className="p-4 bg-blue-50 rounded">
            <h3 className="font-semibold text-lg mb-2">Your Daily Calorie Needs</h3>
            <div className="text-3xl font-bold text-blue-700 mb-2">
              {result.maintenance_calories.toLocaleString()} calories/day
            </div>
            <p className="text-sm text-gray-600">
              This is the estimated number of calories you need to maintain your current weight.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 rounded border border-green-100">
              <h4 className="font-medium text-green-800 mb-2">Weight Loss</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>Mild weight loss (0.25 kg/week):</span>
                  <span className="font-medium">{goals.mildLoss.toLocaleString()} cal/day</span>
                </li>
                <li className="flex justify-between">
                  <span>Weight loss (0.5 kg/week):</span>
                  <span className="font-medium">{goals.weightLoss.toLocaleString()} cal/day</span>
                </li>
                <li className="text-xs text-gray-500 mt-2">
                  A deficit of 500 calories/day may lead to ~0.5 kg/week weight loss
                </li>
              </ul>
            </div>
            
            <div className="p-4 bg-yellow-50 rounded border border-yellow-100">
              <h4 className="font-medium text-yellow-800 mb-2">Weight Gain</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>Mild weight gain (0.25 kg/week):</span>
                  <span className="font-medium">{goals.mildGain.toLocaleString()} cal/day</span>
                </li>
                <li className="flex justify-between">
                  <span>Weight gain (0.5 kg/week):</span>
                  <span className="font-medium">{goals.weightGain.toLocaleString()} cal/day</span>
                </li>
                <li className="text-xs text-gray-500 mt-2">
                  A surplus of 500 calories/day may lead to ~0.5 kg/week weight gain
                </li>
              </ul>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 rounded text-sm">
            <h4 className="font-medium mb-2">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>These are estimates. Individual needs may vary.</li>
              <li>For best results, track your intake and adjust based on progress.</li>
              <li>Consult a healthcare provider before making significant dietary changes.</li>
              <li>Extreme calorie restriction can be harmful to your health.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

// Mini BMR Calculator component for the popup
const BMRCalculatorMini = ({ onClose }) => {
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    gender: 'male',
  });
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateBMR = (e) => {
    e.preventDefault();
    
    if (!formData.weight || !formData.height || !formData.age) {
      return;
    }
    
    let bmr;
    if (formData.gender === 'male') {
      bmr = 88.362 + (13.397 * parseFloat(formData.weight)) + 
            (4.799 * parseFloat(formData.height)) - 
            (5.677 * parseInt(formData.age, 10));
    } else {
      bmr = 447.593 + (9.247 * parseFloat(formData.weight)) + 
            (3.098 * parseFloat(formData.height)) - 
            (4.330 * parseInt(formData.age, 10));
    }
    
    setResult(Math.round(bmr));
    
    // Dispatch event to update parent component
    window.dispatchEvent(new CustomEvent('bmrCalculated', { 
      detail: { bmr: Math.round(bmr) } 
    }));
  };

  return (
    <div>
      <form onSubmit={calculateBMR} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Height (cm)</label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              className="w-full p-1 text-sm border rounded"
              placeholder="170"
              min="0"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-xs text-gray-600 mb-1">Weight (kg)</label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              className="w-full p-1 text-sm border rounded"
              placeholder="70"
              min="0"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-xs text-gray-600 mb-1">Age</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className="w-full p-1 text-sm border rounded"
              placeholder="30"
              min="0"
              max="120"
            />
          </div>
          
          <div>
            <label className="block text-xs text-gray-600 mb-1">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full p-1 text-sm border rounded"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <button
            type="submit"
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            Calculate BMR
          </button>
          
          {result !== null && (
            <div className="text-sm font-medium">
              Your BMR: <span className="text-blue-600">{result} cal/day</span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default CalorieIntakeCalculator;
