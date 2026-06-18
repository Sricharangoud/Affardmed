import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Key, Globe, Layers, UserCheck } from 'lucide-react';
import { Button, Alert, Spinner } from './UI';
import { apiService, getConfig, setConfig } from '../services/api';

export function SettingsModal({ isOpen, onClose, onConfigChange }) {
  const [isMock, setIsMock] = useState(true);
  const [token, setToken] = useState('');
  
  // Registration Form State
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: ''
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Load current config on open
  useEffect(() => {
    if (isOpen) {
      const config = getConfig();
      setIsMock(config.isMock);
      setToken(config.token);
      setSuccessMsg('');
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = (e) => {
    if (e) e.preventDefault();
    setConfig(isMock, token);
    setSuccessMsg('Settings updated successfully!');
    setErrorMsg('');
    setTimeout(() => {
      onConfigChange();
      onClose();
    }, 800);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await apiService.register(regForm);
      // Let's assume the API response returns clientID, clientSecret, token or some credentials
      // Typical Affordmed response structures:
      // { clientID, clientSecret, ... } - and candidates then use another endpoint to authenticate,
      // or sometimes the register returns token directly.
      // Since it varies, we will see if a token is in the response. If not, we will inform the user.
      const responseToken = response.token || response.access_token || response.accessToken || response.clientSecret;
      
      if (responseToken) {
        setToken(responseToken);
        setIsMock(false); // Switch to live mode
        setConfig(false, responseToken); // Persist
        setSuccessMsg('Registration successful! Live API mode is now active.');
        setTimeout(() => {
          onConfigChange();
          onClose();
        }, 1500);
      } else {
        // If it returns clientID/Secret, we display them so the candidate can save it
        console.log('Register successful response:', response);
        const credString = `ClientID: ${response.clientID || 'N/A'}, ClientSecret: ${response.clientSecret || 'N/A'}`;
        setSuccessMsg(`Registration successful! Generated credentials: ${credString}. Please use the Client Secret as your Token.`);
        if (response.clientSecret) {
          setToken(response.clientSecret);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please double-check your credentials and access code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 shadow-2xl p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-600" />
              API Connection Settings
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Configure data source, access tokens, or register candidate account
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-lg">
            <X className="h-4 w-4 text-stone-500" />
          </Button>
        </div>

        {/* Feedback Messages */}
        {successMsg && <Alert variant="info" message={successMsg} className="mb-4" />}
        {errorMsg && <Alert variant="error" message={errorMsg} className="mb-4" />}

        {/* Mode Toggle */}
        <div className="bg-stone-50 rounded-xl border border-stone-200/60 p-4 mb-6">
          <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-3">
            Select Configuration Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsMock(true)}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-semibold border transition-all ${
                isMock 
                  ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-sm shadow-amber-500/5' 
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Layers className="h-4 w-4" />
              Mock Simulation
            </button>
            <button
              type="button"
              onClick={() => setIsMock(false)}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-semibold border transition-all ${
                !isMock 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-sm shadow-emerald-600/5' 
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              Live Endpoint API
            </button>
          </div>
          <p className="text-[11px] text-stone-500 mt-3 leading-relaxed">
            {isMock 
              ? '✨ Mock mode generates realistic mock student notifications offline, bypasses server authorization, and allows immediate testing of pagination, filtering, and inbox sorting.' 
              : '🔌 Live API mode connects to the server. You must provide a valid authorization bearer token or register below.'
            }
          </p>
        </div>

        {/* Form sections */}
        {isMock ? (
          /* Mock Mode Form */
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl">
                Save & Start Mocking
              </Button>
            </div>
          </form>
        ) : (
          /* Live API Mode Form */
          <div className="space-y-6">
            
            {/* Direct Token Configuration */}
            <div className="space-y-3 pb-6 border-b border-stone-100">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                Direct Token Injection
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Key className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
                  <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Enter Authorization Bearer Token (or Client Secret)..."
                    className="w-full h-10 pl-9 pr-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono text-stone-800"
                  />
                </div>
                <Button onClick={handleSaveConfig} className="rounded-xl flex-shrink-0">
                  Apply Token
                </Button>
              </div>
            </div>

            {/* Candidate Registration Form */}
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-stone-500" />
                <h3 className="text-sm font-bold text-stone-700">
                  Register New Candidate Account
                </h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                    placeholder="e.g. Poorna Sai"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({...regForm, email: e.target.value})}
                    placeholder="e.g. poorna@example.com"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={regForm.mobileNo}
                    onChange={(e) => setRegForm({...regForm, mobileNo: e.target.value})}
                    placeholder="e.g. 9876543210"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">GitHub Username</label>
                  <input
                    type="text"
                    required
                    value={regForm.githubUsername}
                    onChange={(e) => setRegForm({...regForm, githubUsername: e.target.value})}
                    placeholder="e.g. poornasai"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">University Roll Number</label>
                  <input
                    type="text"
                    required
                    value={regForm.rollNo}
                    onChange={(e) => setRegForm({...regForm, rollNo: e.target.value})}
                    placeholder="e.g. 12345"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600">6-Character Access Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={regForm.accessCode}
                    onChange={(e) => setRegForm({...regForm, accessCode: e.target.value})}
                    placeholder="e.g. aBcDeF"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-stone-800 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={loading} className="rounded-xl flex gap-2">
                  {loading && <Spinner size="sm" />}
                  Register & Activate Live API
                </Button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default SettingsModal;
