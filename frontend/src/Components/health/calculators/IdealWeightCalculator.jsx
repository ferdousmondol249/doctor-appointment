import React, { useState } from 'react';

const IdealWeightCalculator = () => {
  const [formData, setFormData] = useState({
    height: '',
    gender: 'male',
    unit: 'cm',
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

  const calculateIdealWeight = async (e) => {
    e.preventDefault();
    
    if (!formData.height) {
      setError('Please enter your height');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Convert height to cm if in feet/inches or inches
      let heightInCm = parseFloat(formData.height);
      
      if (formData.unit === 'ft') {
        // Convert feet to cm (1 ft = 30.48 cm)
        heightInCm = heightInCm * 30.48;
      } else if (formData.unit === 'in') {
        // Convert inches to cm (1 in = 2.54 cm)
        heightInCm = heightInCm * 2.54;
      }
      
      const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : '';
      const response = await fetch(`${API_BASE}/api/health/calculators/ideal-weight`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          height_cm: heightInCm,
          gender: formData.gender
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to calculate ideal weight');
      }
      
      const data = await response.json();
      
      // Convert kg to lbs if needed
      const convertToLbs = (kg) => (kg * 2.20462).toFixed(1);
      
      setResult({
        ...data,
        ideal_weight_lbs: convertToLbs(data.ideal_weight_kg),
        healthy_weight_range_lbs: {
          min: convertToLbs(data.healthy_weight_range.min),
          max: convertToLbs(data.healthy_weight_range.max)
        }
      });
    } catch (err) {
      setError(err.message || 'Failed to calculate ideal weight');
    } finally {
      setLoading(false);
    }
  };

  // Helper to format height display
  const formatHeightDisplay = () => {
    if (!formData.height) return '';
    
    const height = parseFloat(formData.height);
    
    if (formData.unit === 'cm') {
      return `${height} cm`;
    } else if (formData.unit === 'in') {
      return `${height} inches`;
    } else {
      // Convert cm to feet and inches for display
      const totalInches = height / 2.54;
      const feet = Math.floor(totalInches / 12);
      const inches = Math.round(totalInches % 12);
      return `${feet}'${inches}" (${height} cm)`;
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Ideal Weight Calculator</h2>
      <p className="text-sm text-gray-600 mb-4">
        Calculate your ideal weight range based on your height and gender.
      </p>
      
      <form onSubmit={calculateIdealWeight} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Height
            </label>
            <div className="flex">
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                className="flex-1 p-2 border rounded-l"
                placeholder={`e.g. ${formData.unit === 'cm' ? '170' : formData.unit === 'in' ? '66' : '5.7'}`}
                min={formData.unit === 'cm' ? '100' : '3'}
                max={formData.unit === 'cm' ? '250' : formData.unit === 'in' ? '100' : '8'}
                step={formData.unit === 'ft' ? '0.1' : '1'}
              />
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="p-2 border-t border-r border-b rounded-r bg-gray-50"
              >
                <option value="cm">cm</option>
                <option value="in">inches</option>
                <option value="ft">feet</option>
              </select>
            </div>
            {formData.unit === 'ft' && (
              <p className="text-xs text-gray-500 mt-1">
                Enter height in feet (e.g., 5.7 for 5'7")
              </p>
            )}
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
          {loading ? 'Calculating...' : 'Calculate Ideal Weight'}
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
            <h3 className="font-semibold text-lg mb-2">Your Results</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-600">For your height:</div>
                <div className="text-lg font-medium">{formatHeightDisplay()}</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-white rounded border">
                  <div className="text-sm text-gray-600">Ideal Weight</div>
                  <div className="text-xl font-bold text-blue-700">
                    {result.ideal_weight_kg.toFixed(1)} kg
                  </div>
                  <div className="text-sm text-gray-500">
                    ({result.ideal_weight_lbs} lbs)
                  </div>
                </div>
                
                <div className="p-3 bg-white rounded border">
                  <div className="text-sm text-gray-600">Healthy Weight Range</div>
                  <div className="text-lg font-medium">
                    {result.healthy_weight_range.min.toFixed(1)} - {result.healthy_weight_range.max.toFixed(1)} kg
                  </div>
                  <div className="text-sm text-gray-500">
                    ({result.healthy_weight_range_lbs.min} - {result.healthy_weight_range_lbs.max} lbs)
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 rounded text-sm">
            <h4 className="font-medium mb-2">About Ideal Weight</h4>
            <p className="mb-2">
              Your ideal weight is an estimate of a healthy weight based on your height and gender. 
              It's calculated using the Robinson formula, which is one of the most accurate methods.
            </p>
            <p className="mb-2">
              The healthy weight range is based on a Body Mass Index (BMI) between 18.5 and 24.9, 
              which is considered normal weight for most adults.
            </p>
            <p>
              <strong>Note:</strong> These are general guidelines and may not apply to everyone. 
              Factors like muscle mass, body composition, and overall health should also be considered.
            </p>
          </div>
          
          <div className="p-4 bg-yellow-50 rounded border border-yellow-100 text-sm">
            <h4 className="font-medium mb-2">Limitations</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Not suitable for children or teenagers under 18</li>
              <li>May not be accurate for athletes with high muscle mass</li>
              <li>Doesn't account for body composition or fat distribution</li>
              <li>Not a substitute for professional medical advice</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default IdealWeightCalculator;
