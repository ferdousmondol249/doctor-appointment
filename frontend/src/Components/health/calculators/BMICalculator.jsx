import React, { useState } from 'react';

const BMICalculator = () => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const calculateBMI = async (e) => {
    e.preventDefault();
    
    if (!height || !weight) {
      setError('Please enter both height and weight');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const API_BASE = import.meta?.env?.VITE_API_URL ?? 'http://127.0.0.1:8000';
      const response = await fetch(`${API_BASE}/api/health/calculators/bmi`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          weight_kg: parseFloat(weight),
          height_cm: parseFloat(height)
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to calculate BMI');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate BMI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">BMI Calculator</h2>
      
      <form onSubmit={calculateBMI} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Height (cm)
          </label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Enter height in cm"
            step="0.1"
            min="0"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Weight (kg)
          </label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Enter weight in kg"
            step="0.1"
            min="0"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? 'Calculating...' : 'Calculate BMI'}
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
          <div className="grid grid-cols-2 gap-2">
            <div className="font-medium">Your BMI:</div>
            <div className="text-right font-bold">{result.bmi}</div>
            
            <div className="font-medium">Category:</div>
            <div className="text-right">{result.category}</div>
            
            <div className="font-medium">Healthy Range:</div>
            <div className="text-right">
              {result.healthy_range.min} - {result.healthy_range.max}
            </div>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-blue-600 h-4 rounded-full" 
                style={{
                  width: `${Math.min(100, Math.max(0, (result.bmi - 15) * 3.33))}%`
                }}
              ></div>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span>Underweight</span>
              <span>Normal</span>
              <span>Overweight</span>
              <span>Obese</span>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 rounded text-sm">
            <p className="font-medium">What does this mean?</p>
            <p className="mt-1">
              {result.bmi < 18.5 ? (
                'You are underweight. Consider consulting a healthcare provider for dietary advice.'
              ) : result.bmi < 25 ? (
                'Your weight is in the healthy range for your height. Maintain a balanced diet and regular exercise.'
              ) : result.bmi < 30 ? (
                'You are overweight. Consider lifestyle changes like healthier eating and more physical activity.'
              ) : (
                'You are in the obese category. It is recommended to consult a healthcare provider for personalized advice.'
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BMICalculator;
