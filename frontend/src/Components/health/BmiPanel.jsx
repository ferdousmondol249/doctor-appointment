// src/components/health/BmiPanel.jsx
import React, { useMemo, useState, useContext } from "react";
import { AppContext } from "../../Context/AppContex";

const categories = [
  { key: "underweight", color: "text-sky-700 bg-sky-50 ring-sky-200" },
  { key: "normal", color: "text-emerald-700 bg-emerald-50 ring-emerald-200" },
  { key: "overweight", color: "text-amber-700 bg-amber-50 ring-amber-200" },
  { key: "obese", color: "text-rose-700 bg-rose-50 ring-rose-200" },
];

export default function BmiPanel({ onComputeRemote }) {
  const { API } = useContext(AppContext);
  const [hInch, setHInch] = useState(67);
  const [w, setW] = useState(65);
  const [bmiResult, setBmiResult] = useState(null);
  const [advice, setAdvice] = useState(null);
  const ring = useMemo(() => bmiResult ? (categories.find(c => c.key === bmiResult.category)?.color || "") : "", [bmiResult]);

  const computeAndAdvise = async () => {
    try {
      const height_cm = hInch * 2.54;
      const res = await fetch(`${API}/api/health/bmi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ height_cm, weight_kg: w })
      });
      const data = await res.json();
      setBmiResult({ bmi: data.bmi, category: data.category });

      const res2 = await fetch(`${API}/api/health/bmi/advice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ height_cm, weight_kg: w }),
      });
      const adv = await res2.json();
      setAdvice(adv);
      onComputeRemote?.(height_cm, w, data, adv);
    } catch(e) { console.error(e); }
  };

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <label className="block text-sm text-gray-600 mb-1">Height (inch)</label>
          <input type="number" value={hInch} onChange={(e)=>setHInch(+e.target.value)} className="w-full border rounded px-3 py-2"/>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <label className="block text-sm text-gray-600 mb-1">Weight (kg)</label>
          <input type="number" value={w} onChange={(e)=>setW(+e.target.value)} className="w-full border rounded px-3 py-2"/>
        </div>
        <div className="bg-white p-4 rounded-lg border flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">BMI</div>
            {bmiResult ? (
              <div className={`mt-1 inline-flex items-center gap-2 rounded-full ring-1 px-3 py-1 font-semibold ${ring}`}>
                {bmiResult.bmi} • {bmiResult.category}
              </div>
            ) : <div className="mt-1 text-xs text-gray-400">Enter values and click Get Advice</div>}
          </div>
          <button onClick={computeAndAdvise} className="px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700">Get Advice</button>
        </div>
      </div>

      {advice?.advice && (
        <div className={`mt-6 p-4 rounded border ${advice.urgencyFlag ? "border-rose-300 bg-rose-50" : "border-emerald-200 bg-emerald-50"}`}>
          <div className="font-semibold mb-1">Guidance</div>
          <div className="text-sm text-gray-800">{advice.advice}</div>
          <div className="mt-2 text-xs text-gray-500">This is not a medical diagnosis; consult a clinician for concerns.</div>
        </div>
      )}
    </div>
  );
}
