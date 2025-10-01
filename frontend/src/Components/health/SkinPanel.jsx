import React, { useContext, useState } from "react";
import { AppContext } from "../../Context/AppContex";

export default function SkinPanel() {
  const { API } = useContext(AppContext);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedCondition, setSelectedCondition] = useState("");
  const [advice, setAdvice] = useState(null);
  const [step, setStep] = useState(1); // 1: Upload, 2: Select Condition, 3: View Advice

  // Handle file selection
  const onSelect = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setAnalysisResult(null);
    setSelectedCondition("");
    setAdvice(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  // Step 1: Analyze the skin image
  const analyzeSkin = async () => {
    if (!file) {
      alert("Please select an image first");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API}/api/health/skin/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const data = await response.json();
      setAnalysisResult(data);
      setStep(2); // Move to condition selection step
    } catch (error) {
      console.error("Error analyzing skin:", error);
      alert("Failed to analyze skin image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Get advice for selected condition
  const getAdvice = async () => {
    if (!selectedCondition) {
      alert("Please select a condition first");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API}/api/health/skin/advice`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          condition: selectedCondition,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get advice");
      }

      const data = await response.json();
      setAdvice(data);
      setStep(3); // Move to advice view step
    } catch (error) {
      console.error("Error getting advice:", error);
      alert("Failed to get advice. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Reset the form
  const startOver = () => {
    setFile(null);
    setPreview("");
    setAnalysisResult(null);
    setSelectedCondition("");
    setAdvice(null);
    setStep(1);
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Skin Condition Analysis</h2>
        {step > 1 && (
          <button
            onClick={startOver}
            className="text-sm text-purple-600 hover:text-purple-800"
          >
            Start Over
          </button>
        )}
      </div>

      {/* Progress Steps */}
      <div className="flex justify-between mb-8 px-4">
        {[1, 2, 3].map((stepNum) => (
          <div key={stepNum} className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= stepNum
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {stepNum}
            </div>
            <div className="text-xs mt-1">
              {stepNum === 1 ? 'Upload' : stepNum === 2 ? 'Select' : 'Advice'}
            </div>
          </div>
        ))}
      </div>

      {/* Step 1: Upload Image */}
      {step === 1 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium mb-4">Upload Skin Image</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            {!preview ? (
              <div>
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mt-2 text-sm text-gray-600">
                  Upload a clear photo of the affected skin area
                </p>
                <label className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 cursor-pointer">
                  Select Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onSelect}
                    className="sr-only"
                  />
                </label>
              </div>
            ) : (
              <div>
                <div className="max-w-md mx-auto">
                  <img
                    src={preview}
                    alt="Skin preview"
                    className="max-w-full h-auto rounded-lg border border-gray-200"
                  />
                </div>
                <button
                  onClick={analyzeSkin}
                  disabled={loading}
                  className={`mt-4 px-6 py-2 rounded-md text-white font-medium ${
                    loading
                      ? "bg-gray-400"
                      : "bg-purple-600 hover:bg-purple-700"
                  }`}
                >
                  {loading ? "Analyzing..." : "Analyze Image"}
                </button>
              </div>
            )}
          </div>
          <div className="mt-4 text-sm text-gray-500">
            <p>Tips for best results:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>Use good lighting</li>
              <li>Take a close-up of the affected area</li>
              <li>Keep the camera steady</li>
              <li>Avoid filters or edits</li>
            </ul>
          </div>
        </div>
      )}

      {/* Step 2: Select Condition */}
      {step === 2 && analysisResult && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium mb-4">Select the Most Accurate Condition</h3>
          <p className="text-sm text-gray-600 mb-4">
            Based on our analysis, here are the most likely conditions. Please select the one that best matches your symptoms.
          </p>
          
          <div className="space-y-4">
            {analysisResult.possibleConditions.map((condition, index) => (
              <div 
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedCondition === condition.name
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
                onClick={() => setSelectedCondition(condition.name)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {condition.name}
                      {condition.urgent && (
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Urgent
                        </span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{condition.description}</p>
                  </div>
                  <div className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {Math.round(condition.confidence * 100)}% match
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={getAdvice}
              disabled={!selectedCondition || loading}
              className={`px-6 py-2 rounded-md text-white font-medium ${
                !selectedCondition || loading
                  ? "bg-gray-400"
                  : "bg-purple-600 hover:bg-purple-700"
              }`}
            >
              {loading ? "Loading..." : "Get Advice"}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: View Advice */}
      {step === 3 && advice && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-medium text-gray-900">{advice.condition}</h3>
              <p className="text-sm text-gray-600 mt-1">{advice.description}</p>
            </div>
            {advice.urgent && (
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
                Seek Medical Attention
              </span>
            )}
          </div>

          <div className="mt-6">
            <h4 className="font-medium text-gray-900 mb-3">Recommended Actions</h4>
            <ul className="space-y-2">
              {Array.isArray(advice.advice) ? (
                advice.advice.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <span className="flex-shrink-0 h-5 w-5 text-purple-500 mr-2">•</span>
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))
              ) : (
                <li className="text-gray-700">{advice.advice}</li>
              )}
            </ul>
          </div>

          <div className="mt-8 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <span className="font-medium">Important:</span> This tool is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={startOver}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700"
            >
              Analyze Another Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
