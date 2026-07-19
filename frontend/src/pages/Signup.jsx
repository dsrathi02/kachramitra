import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Leaf, User, Phone, Mail, Lock, ArrowRight, AlertCircle, Loader, ShieldCheck } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('picker');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signUpUser, user } = useAuth();
  const navigate = useNavigate();

  // If user is already authenticated, redirect to home
  useEffect(() => {
    if (user) {
      navigate('/home');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const data = await signUpUser(email, password, name, phone, role);
      
      if (data.session) {
        // Logged in immediately
        navigate('/home');
      } else {
        // Email confirmation is required
        setInfoMessage('Account created successfully! Please check your email inbox to verify your account.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred during registration. Please check inputs and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 rounded-full bg-eco-200/30 blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-eco-300/20 blur-3xl"></div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-soft p-8 relative z-10 animate-fade-in-up">
        {/* Logo and header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-eco-50 rounded-2xl mb-3 border border-eco-100">
            <Leaf className="w-7 h-7 text-eco-600 animate-pulse" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 font-sans mb-1">
            Join Kachra<span className="text-eco-600">Mitra</span>
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Start saving the planet & earning money today
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-800 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            <div>
              <p className="font-semibold">Registration Failed</p>
              <p className="text-rose-600/90">{error}</p>
            </div>
          </div>
        )}

        {/* Info/Verification Alert */}
        {infoMessage && (
          <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm">
            <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
            <div>
              <p className="font-semibold">Confirm Your Email</p>
              <p className="text-emerald-700">{infoMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Phone Number
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4.5 h-4.5" />
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-555-5555"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength="6"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Role Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              I want to join as a
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all duration-200"
            >
              <option value="picker">Waste Picker (Collect & Sell Waste)</option>
              <option value="buyer">Scrap Buyer (Own a Recycling/Scrap Shop)</option>
            </select>
            <p className="text-[11px] text-slate-400 mt-1 pl-1">
              {role === 'picker'
                ? '⭐ Register as picker to log waste items, check prices, calculate carbon footprint and find buyers.'
                : '🏬 Register as buyer to display your shop, and accept waste materials from pickers.'}
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-eco-600 to-eco-700 hover:from-eco-700 hover:to-eco-800 text-white font-bold rounded-2xl shadow-md shadow-eco-600/20 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-600 flex items-center justify-center gap-2 group transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Sign Up Now</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Login redirection */}
        <div className="mt-6 text-center border-t border-slate-100 pt-5">
          <p className="text-sm text-slate-500 font-medium">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-eco-600 hover:text-eco-700 font-bold hover:underline transition-colors"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
