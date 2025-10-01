import React, { useState, useEffect } from 'react';
import { format, addDays, parseISO } from 'date-fns';

const PregnancyOvulationCalculator = () => {
  const [formData, setFormData] = useState({
    lastPeriod: '',
    cycleLength: 28,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showInfo, setShowInfo] = useState({
    fertilityWindow: false,
    ovulation: false,
    nextPeriod: false,
    dueDate: false,
  });

  // Set default last period to today's date
  useEffect(() => {
    if (!formData.lastPeriod) {
      const today = new Date();
      const formattedDate = format(today, 'yyyy-MM-dd');
      setFormData(prev => ({
        ...prev,
        lastPeriod: formattedDate
      }));
    }
  }, [formData.lastPeriod]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const toggleInfo = (key) => {
    setShowInfo(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const calculateFertility = async (e) => {
    e.preventDefault();
    
    if (!formData.lastPeriod) {
      setError('Please enter the first day of your last period');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : '';
      const response = await fetch(`${API_BASE}/api/health/calculators/fertility-window`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          last_period: formData.lastPeriod,
          cycle_length: parseInt(formData.cycleLength, 10)
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to calculate fertility window');
      }
      
      const data = await response.json();
      
      // Calculate estimated due date (280 days from last period)
      const lastPeriodDate = parseISO(formData.lastPeriod);
      const dueDate = addDays(lastPeriodDate, 280);
      
      // Add due date to results
      setResult({
        ...data,
        due_date: format(dueDate, 'MMMM d, yyyy')
      });
    } catch (err) {
      setError(err.message || 'Failed to calculate fertility window');
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return format(date, 'MMMM d, yyyy');
  };

  // Calculate current pregnancy week and day
  const getPregnancyProgress = () => {
    if (!formData.lastPeriod) return null;
    
    const lastPeriod = parseISO(formData.lastPeriod);
    const today = new Date();
    const daysPregnant = Math.floor((today - lastPeriod) / (1000 * 60 * 60 * 24));
    
    if (daysPregnant < 0) return null;
    
    const weeks = Math.floor(daysPregnant / 7);
    const days = daysPregnant % 7;
    
    // Calculate trimester
    let trimester = 1;
    if (weeks >= 12) trimester = 2;
    if (weeks >= 27) trimester = 3;
    
    return {
      weeks,
      days,
      trimester,
      progress: Math.min(100, Math.round((daysPregnant / 280) * 100))
    };
  };

  const pregnancyProgress = getPregnancyProgress();

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Pregnancy & Ovulation Calculator</h2>
      
      <form onSubmit={calculateFertility} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First day of last period <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="lastPeriod"
              value={formData.lastPeriod}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              max={format(new Date(), 'yyyy-MM-dd')}
              required
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Average cycle length (days)
              </label>
              <span className="text-xs text-gray-500">
                Usually 21-35 days
              </span>
            </div>
            <input
              type="number"
              name="cycleLength"
              value={formData.cycleLength}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              min="21"
              max="45"
              step="1"
            />
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-600 text-white py-2 px-4 rounded hover:bg-pink-700 disabled:bg-pink-400"
        >
          {loading ? 'Calculating...' : 'Calculate'}
        </button>
      </form>
      
      {error && (
        <div className="mt-4 p-2 text-red-600 bg-red-100 rounded">
          {error}
        </div>
      )}
      
      {pregnancyProgress && pregnancyProgress.weeks >= 0 && (
        <div className="mt-6 p-4 bg-blue-50 rounded">
          <h3 className="font-semibold text-lg mb-2">Your Pregnancy Progress</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 bg-white rounded border text-center">
              <div className="text-2xl font-bold text-pink-600">
                {pregnancyProgress.weeks}
              </div>
              <div className="text-sm text-gray-600">Weeks Pregnant</div>
            </div>
            <div className="p-3 bg-white rounded border text-center">
              <div className="text-2xl font-bold text-pink-600">
                {pregnancyProgress.trimester}
              </div>
              <div className="text-sm text-gray-600">Trimester</div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-pink-600 h-2.5 rounded-full" 
              style={{ width: `${pregnancyProgress.progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Week 1</span>
            <span>Week 40</span>
          </div>
        </div>
      )}
      
      {result && (
        <div className="mt-6 space-y-6">
          <div className="p-4 bg-pink-50 rounded-lg border border-pink-100">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-lg text-pink-800">Due Date</h3>
              <button 
                onClick={() => toggleInfo('dueDate')}
                className="text-pink-600 hover:text-pink-800"
                aria-label="More information"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="text-2xl font-bold text-pink-700">
              {result.due_date}
            </div>
            {showInfo.dueDate && (
              <div className="mt-2 p-2 bg-white rounded text-sm text-gray-600">
                Estimated due date is calculated as 280 days (40 weeks) from the first day of your last period.
                Only about 5% of women deliver on their exact due date.
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-blue-800">Fertility Window</h3>
                <button 
                  onClick={() => toggleInfo('fertilityWindow')}
                  className="text-blue-600 hover:text-blue-800"
                  aria-label="More information"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="space-y-1">
                <div className="font-medium">
                  {formatDate(result.fertility_window.start)} - {formatDate(result.fertility_window.end)}
                </div>
                <div className="text-sm text-gray-600">
                  Best time to try to conceive
                </div>
              </div>
              {showInfo.fertilityWindow && (
                <div className="mt-2 p-2 bg-white rounded text-sm text-gray-600">
                  Your fertile window is the 6 days leading up to and including ovulation. 
                  You're most fertile in the 2-3 days before ovulation and on ovulation day.
                </div>
              )}
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-purple-800">Ovulation Day</h3>
                <button 
                  onClick={() => toggleInfo('ovulation')}
                  className="text-purple-600 hover:text-purple-800"
                  aria-label="More information"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="space-y-1">
                <div className="font-medium">
                  {formatDate(result.ovulation_day)}
                </div>
                <div className="text-sm text-gray-600">
                  Estimated ovulation date
                </div>
              </div>
              {showInfo.ovulation && (
                <div className="mt-2 p-2 bg-white rounded text-sm text-gray-600">
                  Ovulation typically occurs about 14 days before your next period starts. 
                  An egg lives for 12-24 hours after being released.
                </div>
              )}
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg border border-green-100">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-green-800">Next Period</h3>
                <button 
                  onClick={() => toggleInfo('nextPeriod')}
                  className="text-green-600 hover:text-green-800"
                  aria-label="More information"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="space-y-1">
                <div className="font-medium">
                  {formatDate(result.next_period)}
                </div>
                <div className="text-sm text-gray-600">
                  Expected start of next period
                </div>
              </div>
              {showInfo.nextPeriod && (
                <div className="mt-2 p-2 bg-white rounded text-sm text-gray-600">
                  This is an estimate based on your average cycle length. 
                  Many factors can affect your cycle length and ovulation timing.
                </div>
              )}
            </div>
            
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
              <h3 className="font-semibold text-yellow-800 mb-2">Next Fertility Window</h3>
              <div className="space-y-1">
                <div className="font-medium">
                  {formatDate(result.next_fertility_window.start)} - {formatDate(result.next_fertility_window.end)}
                </div>
                <div className="text-sm text-gray-600">
                  Projected next fertile period
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm">
            <h4 className="font-medium mb-2">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>These are estimates based on the information provided.</li>
              <li>Many factors can affect ovulation timing, including stress, illness, and changes in routine.</li>
              <li>If you're trying to conceive, consider tracking ovulation with additional methods like basal body temperature or ovulation predictor kits.</li>
              <li>For medical advice, please consult a healthcare provider.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default PregnancyOvulationCalculator;
