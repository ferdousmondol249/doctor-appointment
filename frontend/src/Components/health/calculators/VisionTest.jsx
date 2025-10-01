import React, { useState } from 'react';

// Snellen chart letters (standard vision test chart)
const SNELLEN_CHART = [
  { size: '200', letters: ['E'] },
  { size: '100', letters: ['F', 'P'] },
  { size: '70', letters: ['T', 'O', 'Z'] },
  { size: '50', letters: ['L', 'P', 'E', 'D'] },
  { size: '40', letters: ['P', 'E', 'C', 'F', 'D'] },
  { size: '30', letters: ['E', 'D', 'F', 'C', 'Z', 'P'] },
  { size: '20', letters: ['F', 'E', 'L', 'O', 'P', 'Z', 'D'] },
];

// Reverse the array to show largest letters first
const CHART_LINES = [...SNELLEN_CHART].reverse();

const VisionTest = () => {
  const [testStarted, setTestStarted] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentLetter, setCurrentLetter] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [testComplete, setTestComplete] = useState(false);
  const [result, setResult] = useState(null);
  const [, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userGuess, setUserGuess] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [testDistance, setTestDistance] = useState(6); // in feet

  // Calculate the current line's visual acuity (e.g., 20/20, 20/40)
  const getVisualAcuity = (lineIndex) => {
    const sizes = ['200', '100', '70', '50', '40', '30', '20'];
    return `20/${sizes[lineIndex]}`;
  };

  // Calculate the font size based on the line and test distance
  const getFontSize = (size) => {
    // Base size for 20 feet (6 meters) distance
    const baseSize = 20;
    // Scale factor based on test distance (default 6 feet)
    const scale = testDistance / 6;
    
    // Calculate font size in em units
    const sizeNum = parseInt(size, 10);
    return `${(baseSize / sizeNum) * scale}em`;
  };

  const startTest = () => {
    setTestStarted(true);
    setCurrentLine(0);
    setCurrentLetter(0);
    setAnswers([]);
    setTestComplete(false);
    setResult(null);
    setUserGuess('');
  };

  const handleGuess = (e) => {
    e.preventDefault();
    
    if (!userGuess) return;
    
    const currentLetterObj = CHART_LINES[currentLine].letters[currentLetter];
    const isCorrect = userGuess.toUpperCase() === currentLetterObj;
    
    // Record the answer
    const newAnswers = [...answers, {
      line: currentLine,
      letterIndex: currentLetter,
      letter: currentLetterObj,
      guess: userGuess.toUpperCase(),
      correct: isCorrect,
      visualAcuity: getVisualAcuity(currentLine)
    }];
    
    setAnswers(newAnswers);
    setUserGuess('');
    
    // Move to next letter or line
    if (currentLetter < CHART_LINES[currentLine].letters.length - 1) {
      // Next letter in current line
      setCurrentLetter(currentLetter + 1);
    } else if (currentLine < CHART_LINES.length - 1) {
      // Move to next line
      setCurrentLine(currentLine + 1);
      setCurrentLetter(0);
    } else {
      // Test complete
      setTestComplete(true);
      submitTestResults(newAnswers);
    }
  };

  const submitTestResults = async (testAnswers) => {
    setLoading(true);
    setError('');
    
    try {
      const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : '';
      const response = await fetch(`${API_BASE}/api/health/calculators/vision-test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          test_type: 'snellen',
          answers: testAnswers
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to process vision test results');
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to process vision test results');
    } finally {
      setLoading(false);
    }
  };

  const renderTestChart = () => {
    if (!testStarted) return null;
    
    return (
      <div className="text-center">
        <div className="mb-6">
          <div 
            className="mx-auto font-bold text-center"
            style={{
              fontSize: getFontSize(CHART_LINES[currentLine].size),
              lineHeight: '1.2',
              fontFamily: 'Arial, sans-serif',
              letterSpacing: '0.2em'
            }}
          >
            {CHART_LINES[currentLine].letters[currentLetter]}
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            Visual Acuity: {getVisualAcuity(currentLine)}
          </div>
          
          <form onSubmit={handleGuess} className="mt-6">
            <div className="flex flex-col items-center space-y-2">
              <input
                type="text"
                value={userGuess}
                onChange={(e) => setUserGuess(e.target.value.toUpperCase())}
                className="text-2xl text-center w-16 h-16 border rounded-lg"
                maxLength={1}
                autoFocus
                disabled={testComplete}
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                disabled={!userGuess || testComplete}
              >
                {testComplete ? 'Test Complete' : 'Submit'}
              </button>
            </div>
          </form>
        </div>
        
        {showHint && (
          <div className="mt-4 p-3 bg-yellow-50 rounded text-sm">
            <p>This is a basic vision test. For best results:</p>
            <ul className="list-disc list-inside mt-1">
              <li>Sit {testDistance} feet ({Math.round(testDistance * 0.3048)} meters) from your screen</li>
              <li>Ensure good lighting in the room</li>
              <li>Cover one eye and read the letters</li>
              <li>Repeat with the other eye</li>
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderResults = () => {
    if (!result) return null;
    
    return (
      <div className="mt-6 p-4 bg-blue-50 rounded">
        <h3 className="font-semibold text-lg mb-2">Test Results</h3>
        <div className="mb-4">
          <div className="text-2xl font-bold text-blue-700">
            {result.score}
          </div>
          <div className="text-lg font-medium">
            {result.result}
          </div>
        </div>
        
        <div className="p-3 bg-white rounded border">
          <p className="mb-2">{result.recommendation}</p>
          <p className="text-sm text-gray-600">
            This is a basic screening test and not a substitute for a professional eye exam.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Vision Test</h2>
      <p className="text-sm text-gray-600 mb-4">
        Take a simple vision test to check your visual acuity.
      </p>
      
      {!testStarted ? (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded">
            <h3 className="font-medium mb-2">How to take the test:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Sit {testDistance} feet ({Math.round(testDistance * 0.3048)} meters) from your screen</li>
              <li>Cover one eye with your hand</li>
              <li>Read the letters from top to bottom</li>
              <li>Type the letter you see and press Enter or click Submit</li>
              <li>Repeat with the other eye</li>
            </ol>
            
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Test Distance (feet)
              </label>
              <input
                type="number"
                value={testDistance}
                onChange={(e) => setTestDistance(parseInt(e.target.value, 10) || 6)}
                className="w-20 p-1 border rounded"
                min="1"
                max="20"
              />
            </div>
          </div>
          
          <button
            onClick={startTest}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
          >
            Start Vision Test
          </button>
        </div>
      ) : (
        <>
          {renderTestChart()}
          {testComplete && renderResults()}
          
          <div className="mt-4 flex justify-between">
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-sm text-blue-600 hover:underline"
            >
              {showHint ? 'Hide Instructions' : 'Show Instructions'}
            </button>
            
            <button
              onClick={startTest}
              className="text-sm text-blue-600 hover:underline"
            >
              Restart Test
            </button>
          </div>
        </>
      )}
      
      {error && (
        <div className="mt-4 p-2 text-red-600 bg-red-100 rounded">
          {error}
        </div>
      )}
      
      <div className="mt-6 p-4 bg-yellow-50 rounded border border-yellow-100 text-sm">
        <h4 className="font-medium mb-2">Important Notes:</h4>
        <ul className="list-disc list-inside space-y-1">
          <li>This is a basic screening test and not a substitute for a professional eye exam.</li>
          <li>Results may vary based on screen size, brightness, and lighting conditions.</li>
          <li>If you're having difficulty seeing the letters, consider scheduling an eye exam.</li>
          <li>Regular eye exams are recommended even if you have no vision problems.</li>
        </ul>
      </div>
    </div>
  );
};

export default VisionTest;
