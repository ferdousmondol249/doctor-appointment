import React, { useContext, useMemo, useState } from "react";
import { AppContext } from "../../Context/AppContex";

export default function XrayPanel() {
  const { API } = useContext(AppContext);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [region, setRegion] = useState("chest");

  const onSelect = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setAdvice(null);
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const [error, setError] = useState(null);

  const predict = async () => {
    if (!file) {
      setError("Please select an X-ray image first");
      return;
    }
    
    setError(null);
    setLoading(true);
    
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("region", region);
      
      const res = await fetch(`${API}/api/health/xray/predict`, { 
        method: "POST", 
        body: fd 
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server responded with status ${res.status}`);
      }
      
      const data = await res.json();
      setResult(data);
      
    } catch (err) {
      console.error("Prediction error:", err);
      setError(err.message || "Failed to analyze X-ray. Please try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const askAdvice = async () => {
    if (!result?.findings) return;
    try {
      setLoading(true);
      const res = await fetch(`${API}/api/health/advice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ findings: result.findings }),
      });
      const data = await res.json();
      setAdvice(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sorted = useMemo(() => {
    const list = result?.findings || [];
    return [...list].sort((a, b) => b.prob - a.prob);
  }, [result]);

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <label className="block text-sm text-gray-600 mb-2">X‑ray Image</label>
          <input type="file" accept="image/*" onChange={onSelect} />
          <div className="mt-3">
            <label className="block text-sm text-gray-600 mb-1">Region</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full border rounded px-2 py-1 text-sm"
            >
              <option value="chest">Chest</option>
              <option value="bone">Bone</option>
              <option value="spine">Spine</option>
              <option value="skull">Skull</option>
              <option value="abdomen">Abdomen</option>
              <option value="extremity">Extremity</option>
            </select>
          </div>
          {preview ? (
            <img src={preview} alt="preview" className="mt-3 w-full rounded border object-contain max-h-64" />
          ) : null}
          <button
            onClick={predict}
            disabled={!file || loading}
            className={`mt-3 px-3 py-2 rounded ${!file || loading ? "bg-gray-200 text-gray-500" : "bg-purple-600 text-white hover:bg-purple-700"}`}
          >
            {loading ? "Analyzing..." : "Analyze X‑ray"}
          </button>
        </div>

        <div className="bg-white p-4 rounded-lg border md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold text-gray-800">Results</div>
            {result?.model && (
              <span className="text-xs text-gray-500">Model: {result.model}</span>
            )}
          </div>

          {error && (
            <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded">
              Error: {error}
            </div>
          )}
          {!result ? (
            <div className="text-gray-500 text-sm">
              {loading ? "Analyzing X-ray..." : "Upload an X-ray to get started"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-2">Condition</th>
                    <th className="text-left px-4 py-2">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((f, i) => (
                    <tr key={i} className="border-t">
                      <td className="px-4 py-2">{f.label}</td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          <div className="w-44 h-2 bg-gray-200 rounded">
                            <div
                              className="h-2 rounded bg-indigo-600"
                              style={{ width: `${Math.round((f.prob || 0) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-700">{Math.round((f.prob || 0) * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={askAdvice}
              disabled={!result?.findings?.length || loading}
              className={`px-3 py-2 rounded ${!result?.findings?.length || loading ? "bg-gray-200 text-gray-500" : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
            >
              Ask for advice
            </button>
          </div>

          {advice?.advice ? (
            <div className={`mt-4 p-4 rounded border ${advice.urgencyFlag ? "border-rose-300 bg-rose-50" : "border-emerald-200 bg-emerald-50"}`}>
              <div className="font-semibold mb-1">Guidance</div>
              <div className="text-sm text-gray-800">{advice.advice}</div>
              <div className="mt-2 text-xs text-gray-500">This is not a medical diagnosis; consult a clinician for concerns.</div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
