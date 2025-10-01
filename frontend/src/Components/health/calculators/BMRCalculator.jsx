import React, { useState } from 'react';

const BMRCalculator = () => {
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    gender: 'male',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateBMR = async (e) => {
    e.preventDefault();
    
    if (!formData.weight || !formData.height || !formData.age) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const API_BASE = import.meta?.env?.VITE_API_URL ?? 'http://127.0.0.1:8000';
      const response = await fetch(`${API_BASE}/api/health/calculators/bmr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          weight_kg: parseFloat(formData.weight),
          height_cm: parseFloat(formData.height),
          age: parseInt(formData.age, 10),
          gender: formData.gender
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to calculate BMR');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate BMR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">BMR Calculator</h2>
      <p className="text-sm text-gray-600 mb-4">
        Your Basal Metabolic Rate (BMR) is the number of calories you'd burn if you stayed in bed all day.
      </p>
      
      <form onSubmit={calculateBMR} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Height (cm)
            </label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 170"
              min="0"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 70"
              min="0"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Age (years)
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 30"
              min="0"
              max="120"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? 'Calculating...' : 'Calculate BMR'}
        </button>
      </form>
      
      {error && (
        <div className="mt-4 p-2 text-red-600 bg-red-100 rounded">
          {error}
        </div>
      )}
      
      {result && (
        <div className="mt-6 p-4 bg-gray-50 rounded">
          <h3 className="font-semibold text-lg mb-2">Your Results</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">Your BMR:</span>
              <span className="font-bold">{result.bmr.toLocaleString()} calories/day</span>
            </div>
            
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">
                This is the number of calories your body needs to maintain basic functions at rest.
              </p>
              
              <h4 className="font-medium mt-4 mb-2">Daily Calorie Needs Based on Activity Level:</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Sedentary (little or no exercise):</span>
                  <span className="font-medium">
                    {Math.round(result.bmr * 1.2).toLocaleString()} cal/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Lightly active (light exercise 1-3 days/week):</span>
                  <span className="font-medium">
                    {Math.round(result.bmr * 1.375).toLocaleString()} cal/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Moderately active (moderate exercise 3-5 days/week):</span>
                  <span className="font-medium">
                    {Math.round(result.bmr * 1.55).toLocaleString()} cal/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Very active (hard exercise 6-7 days/week):</span>
                  <span className="font-medium">
                    {Math.round(result.bmr * 1.725).toLocaleString()} cal/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Extra active (very hard exercise & physical job):</span>
                  <span className="font-medium">
                    {Math.round(result.bmr * 1.9).toLocaleString()} cal/day
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 rounded text-sm">
              <p className="font-medium">Note:</p>
              <p className="mt-1">
                These are estimates. Your actual calorie needs may vary based on factors like muscle mass, 
                genetics, and overall health. For personalized advice, consult a registered dietitian.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BMRCalculator;
