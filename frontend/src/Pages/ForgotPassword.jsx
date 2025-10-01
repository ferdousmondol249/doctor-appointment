import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); // 1=request, 2=confirm
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const requestCode = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8000/password/reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to request code');
      toast.success('If the email exists, a code has been sent');
      setStep(2);
    } catch (err) {
      toast.error(err.message || 'Failed to request code');
    } finally {
      setLoading(false);
    }
  };

  const confirmReset = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8000/password/reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, new_password: newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to reset password');
      toast.success('Password reset successful. Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-100 to-purple-100 p-6">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-lg overflow-hidden">
        <div className="p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Forgot Password</h1>
          <p className="text-gray-500 mb-6">Reset your password in two quick steps.</p>

          {step === 1 && (
            <form onSubmit={requestCode} className="flex flex-col gap-3">
              <label className="text-sm text-gray-700">Account email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="px-3 py-2 border rounded"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className={`px-4 py-2 rounded text-white ${loading ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700'}`}
              >
                {loading ? 'Sending...' : 'Send Code'}
              </button>
              <div className="text-sm text-gray-600">Remembered your password? <Link className="text-purple-600" to="/login">Back to login</Link></div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={confirmReset} className="flex flex-col gap-3">
              <label className="text-sm text-gray-700">Verification code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit code"
                className="px-3 py-2 border rounded"
                required
              />
              <label className="text-sm text-gray-700">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                className="px-3 py-2 border rounded"
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(1)} className="px-4 py-2 rounded border">Back</button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-4 py-2 rounded text-white ${loading ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700'}`}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
              <div className="text-sm text-gray-600">Wrong email? <button type="button" onClick={() => setStep(1)} className="text-purple-600">Change email</button></div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
