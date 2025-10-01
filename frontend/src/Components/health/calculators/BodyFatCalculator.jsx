import React, { useState, useEffect } from 'react';

const BodyFatCalculator = () => {
  const [formData, setFormData] = useState({
    gender: 'male',
    age: '',
    height: '',
    weight: '',
    neck: '',
    waist: '',
    hip: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showFemaleFields, setShowFemaleFields] = useState(false);

  // Update female-specific fields when gender changes
  useEffect(() => {
    if (formData.gender === 'female') {
      setShowFemaleFields(true);
    } else {
      setShowFemaleFields(false);
      // Clear hip measurement when switching to male
      setFormData(prev => ({ ...prev, hip: '' }));
    }
  }, [formData.gender]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateBodyFat = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    const requiredFields = ['age', 'height', 'weight', 'neck', 'waist'];
    if (formData.gender === 'female') {
      requiredFields.push('hip');
    }
    
    const missingFields = requiredFields.filter(field => !formData[field]);
    if (missingFields.length > 0) {
      setError(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const requestData = {
        gender: formData.gender,
        age: parseInt(formData.age, 10),
        height_cm: parseFloat(formData.height),
        weight_kg: parseFloat(formData.weight),
        neck_cm: parseFloat(formData.neck),
        waist_cm: parseFloat(formData.waist),
      };
      
      if (formData.gender === 'female') {
        requestData.hip_cm = parseFloat(formData.hip);
      }

      const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : '';
      const response = await fetch(`${API_BASE}/api/health/calculators/body-fat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to calculate body fat percentage');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate body fat percentage');
    } finally {
      setLoading(false);
    }
  };

  // Body fat categories based on gender and age
  const getBodyFatCategory = (percentage, gender, age) => {
    if (gender === 'male') {
      if (age >= 20 && age <= 39) {
        if (percentage < 8) return 'Essential fat';
        if (percentage < 20) return 'Athletic';
        if (percentage < 25) return 'Fitness';
        if (percentage < 30) return 'Average';
        return 'Obese';
      } else if (age >= 40 && age <= 59) {
        if (percentage < 11) return 'Essential fat';
        if (percentage < 22) return 'Athletic';
        if (percentage < 28) return 'Fitness';
        if (percentage < 33) return 'Average';
        return 'Obese';
      } else {
        if (percentage < 13) return 'Essential fat';
        if (percentage < 25) return 'Athletic';
        if (percentage < 30) return 'Fitness';
        if (percentage < 35) return 'Average';
        return 'Obese';
      }
    } else {
      if (age >= 20 && age <= 39) {
        if (percentage < 21) return 'Essential fat';
        if (percentage < 33) return 'Athletic';
        if (percentage < 38) return 'Fitness';
        if (percentage < 40) return 'Average';
        return 'Obese';
      } else if (age >= 40 && age <= 59) {
        if (percentage < 23) return 'Essential fat';
        if (percentage < 35) return 'Athletic';
        if (percentage < 40) return 'Fitness';
        if (percentage < 42) return 'Average';
        return 'Obese';
      } else {
        if (percentage < 24) return 'Essential fat';
        if (percentage < 36) return 'Athletic';
        if (percentage < 42) return 'Fitness';
        if (percentage < 44) return 'Average';
        return 'Obese';
      }
    }
  };

  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <div className="flex justify-between items-start">
        <h2 className="text-xl font-semibold mb-4">Body Fat Calculator</h2>
        <button
          onClick={toggleHelp}
          className="text-blue-600 text-sm hover:underline"
          type="button"
        >
          {showHelp ? 'Hide Help' : 'How to measure?'}
        </button>
      </div>
      
      {showHelp && (
        <div className="mb-4 p-3 bg-blue-50 rounded text-sm">
          <h4 className="font-medium mb-2">How to measure correctly:</h4>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Neck:</strong> Measure below the larynx with the tape sloping downward to the front.</li>
            <li><strong>Waist:</strong> Measure at the narrowest point (usually at the navel level).</li>
            {formData.gender === 'female' && (
              <li><strong>Hips:</strong> Measure at the widest part of your hips/buttocks.</li>
            )}
            <li>Ensure the tape is snug but not compressing the skin.</li>
            <li>Take measurements in the morning before eating and after using the bathroom.</li>
          </ul>
        </div>
      )}
      
      <form onSubmit={calculateBodyFat} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender <span className="text-red-500">*</span>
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
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Age (years) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 30"
              min="18"
              max="100"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Height (cm) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 170"
              min="100"
              max="250"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 70"
              min="20"
              max="300"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Neck (cm) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="neck"
              value={formData.neck}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 38"
              min="20"
              max="60"
              step="0.1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Waist (cm) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="waist"
              value={formData.waist}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              placeholder="e.g. 80"
              min="40"
              max="200"
              step="0.1"
            />
          </div>
          
          {showFemaleFields && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hips (cm) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="hip"
                value={formData.hip}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                placeholder="e.g. 95"
                min="50"
                max="200"
                step="0.1"
              />
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? 'Calculating...' : 'Calculate Body Fat %'}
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-3xl font-bold text-blue-700">
                  {result.body_fat_percentage}%
                </div>
                <div className="text-sm text-gray-600">Body Fat Percentage</div>
              </div>
              <div className="border-l pl-4">
                <div className="font-medium">{result.category}</div>
                <div className="text-sm text-gray-600">Category</div>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 rounded">
            <h4 className="font-medium mb-2">Body Fat Categories</h4>
            <div className="space-y-2 text-sm">
              {formData.gender === 'male' ? (
                <>
                  <div className="flex justify-between">
                    <span>Essential fat:</span>
                    <span>2-5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Athletic:</span>
                    <span>6-13%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fitness:</span>
                    <span>14-17%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average:</span>
                    <span>18-24%</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Obese:</span>
                    <span>25%+</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span>Essential fat:</span>
                    <span>10-13%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Athletic:</span>
                    <span>14-20%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fitness:</span>
                    <span>21-24%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average:</span>
                    <span>25-31%</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Obese:</span>
                    <span>32%+</span>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="p-4 bg-yellow-50 rounded text-sm">
            <h4 className="font-medium mb-2">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>This calculator uses the U.S. Navy method and provides an estimate only.</li>
              <li>Results may vary based on body type and other factors.</li>
              <li>Not recommended for athletes with high muscle mass.</li>
              <li>For medical advice, please consult a healthcare professional.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default BodyFatCalculator;
