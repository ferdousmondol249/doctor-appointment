import React, { useContext, useState } from 'react';
import { AppContext } from '../../Context/AppContex';

export default function PrescriptionPanel() {
  const { API } = useContext(AppContext);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const onSelect = (e) => {
    const f = e.target.files?.[0];
    setResult(null);
    setError('');
    if (!f) {
      setFile(null);
      setPreview('');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const analyze = async () => {
    if (!file && !text.trim()) {
      setError('Please upload a prescription image or paste text.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      let res;
      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        res = await fetch(`${API}/api/health/prescription/analyze-image`, {
          method: 'POST',
          body: fd
        });
      } else {
        res = await fetch(`${API}/api/health/prescription/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text })
        });
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || 'Failed to analyze prescription');
      }
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message || 'Failed to analyze prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg border">
      <div className="mb-3">
        <label className="block text-sm text-gray-700 mb-1">Upload Prescription Image</label>
        <input type="file" accept="image/*" onChange={onSelect} />
        {preview && (
          <img src={preview} alt="preview" className="mt-3 w-full max-h-64 object-contain rounded border" />
        )}
      </div>
      
      <button
        onClick={analyze}
        disabled={loading}
        className={`px-3 py-2 rounded ${loading ? 'bg-gray-300 text-gray-600' : 'bg-purple-600 text-white hover:bg-purple-700'}`}
      >
        {loading ? 'Analyzing...' : 'Analyze Prescription'}
      </button>

      {error && (
        <div className="mt-3 p-2 text-sm text-red-700 bg-red-100 rounded">{error}</div>
      )}

      {result && (
        <div className="mt-5 space-y-4">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Medicines</h3>
            {result.medications && result.medications.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2">Name</th>
                      <th className="text-left px-3 py-2">Dose</th>
                      <th className="text-left px-3 py-2">Form</th>
                      <th className="text-left px-3 py-2">Route</th>
                      <th className="text-left px-3 py-2">Frequency</th>
                      <th className="text-left px-3 py-2">Duration</th>
                      <th className="text-left px-3 py-2">Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.medications.map((m, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="px-3 py-2">{m.name || '-'}</td>
                        <td className="px-3 py-2">{m.dose || '-'}</td>
                        <td className="px-3 py-2">{m.form || '-'}</td>
                        <td className="px-3 py-2">{m.route || '-'}</td>
                        <td className="px-3 py-2">{m.frequency || '-'}</td>
                        <td className="px-3 py-2">{m.duration || '-'}</td>
                        <td className="px-3 py-2">{m.instructions || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-sm text-gray-500">No medicines detected.</div>
            )}
          </div>

          {!!(result.warnings && result.warnings.length) && (
            <div className="p-3 bg-yellow-50 border border-yellow-100 rounded">
              <div className="font-medium mb-1">Warnings</div>
              <ul className="list-disc list-inside text-sm text-yellow-800">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.summary && (
            <div className="p-3 bg-blue-50 border border-blue-100 rounded text-sm text-blue-900">
              <div className="font-medium mb-1">Summary</div>
              <div>{result.summary}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
