import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { 
  Leaf, 
  Upload, 
  Trash2, 
  MapPin, 
  RefreshCcw, 
  DollarSign, 
  Award, 
  Camera, 
  Compass, 
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Building,
  ChevronRight,
  TrendingUp,
  Percent
} from 'lucide-react';

const PickerHome = () => {
  const { user } = useAuth();

  // Geolocation states
  const [coords, setCoords] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [loadingBuyers, setLoadingBuyers] = useState(false);
  const [buyers, setBuyers] = useState([]);

  // Waste classification states
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [classifyError, setClassifyError] = useState('');
  const [classification, setClassification] = useState(null);

  // Sale states
  const [weight, setWeight] = useState('');
  const [selling, setSelling] = useState(false);
  const [saleError, setSaleError] = useState('');
  const [saleResult, setSaleResult] = useState(null);

  // Drag and drop states
  const [isDragActive, setIsDragActive] = useState(false);

  // Fetch coordinates on mount for nearby buyers
  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setLoadingBuyers(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        fetchNearbyBuyers(latitude, longitude);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setGeoError(
          error.code === 1 
            ? 'Location access denied. Please enable location permissions.' 
            : 'Unable to retrieve location.'
        );
        setLoadingBuyers(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const fetchNearbyBuyers = async (lat, lng) => {
    setLoadingBuyers(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/buyers?lat=${lat}&lng=${lng}`);
      if (!response.ok) {
        throw new Error('Failed to fetch buyers');
      }
      const data = await response.json();
      setBuyers(data);
    } catch (err) {
      console.error(err);
      setGeoError('Could not connect to backend to load nearby buyers.');
    } finally {
      setLoadingBuyers(false);
    }
  };

  // Image handling
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setSelectedFile(file);
    setClassification(null);
    setSaleResult(null);
    setClassifyError('');
    setSaleError('');

    // Generate preview URL
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleClassify = async () => {
    if (!selectedFile) return;
    setClassifying(true);
    setClassifyError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://127.0.0.1:8000/classify', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze waste image.');
      }

      const data = await response.json();
      // data format: { label, confidence, price_per_kg, co2_per_kg }
      setClassification(data);
    } catch (err) {
      console.error(err);
      setClassifyError(err.message || 'Error occurred while connecting to classification backend.');
    } finally {
      setClassifying(false);
    }
  };

  // Sale logging
  const handleSaleSubmit = async (e) => {
    e.preventDefault();
    if (!classification || !weight || parseFloat(weight) <= 0) {
      setSaleError('Please enter a valid weight in kg.');
      return;
    }
    
    setSelling(true);
    setSaleError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/sale', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          picker_id: user?.id,
          material: classification.label,
          weight: parseFloat(weight),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to record sale transaction.');
      }

      const data = await response.json();
      // data format: { material, weight_kg, price_per_kg, earnings, co2_saved_kg }
      setSaleResult(data);
      setClassification(null); // Clear form after success
      setWeight('');
    } catch (err) {
      console.error(err);
      setSaleError(err.message || 'Error occurred while logging the sale.');
    } finally {
      setSelling(false);
    }
  };

  const resetScanner = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setClassification(null);
    setSaleResult(null);
    setWeight('');
    setClassifyError('');
    setSaleError('');
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-eco-600 to-eco-800 rounded-3xl p-6 md:p-8 text-white shadow-premium relative overflow-hidden animate-fade-in-up">
        {/* Background leaf overlay */}
        <div className="absolute right-0 bottom-[-20%] opacity-15 transform rotate-12">
          <Leaf className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="text-xs uppercase tracking-widest font-extrabold bg-white/20 px-3 py-1 rounded-full border border-white/10">
            {user?.role === 'picker' ? '☘️ Picker Dashboard' : '🏬 Buyer Dashboard'}
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold font-sans mt-3">
            Welcome, {user?.name || user?.email}!
          </h2>
          <p className="text-white/80 mt-2 text-sm leading-relaxed">
            {user?.role === 'picker' 
              ? 'Snap a photo of your waste to classify it instantly, estimate its value, check CO2 offsets, and sell it to nearby scrap shops.'
              : 'Help pickers scan their walk-in recycling items, browse nearby buyers, and keep track of waste classifications.'}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Waste Camera Scanner & Sale Log */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-6">
            
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-eco-50 rounded-xl">
                <Camera className="w-5 h-5 text-eco-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                EcoScanner AI
              </h3>
            </div>

            {/* SCANNER VIEW */}
            {!imagePreview && !saleResult && (
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all ${
                  isDragActive 
                    ? 'border-eco-500 bg-eco-50/50' 
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
                }`}
              >
                <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4 text-slate-400">
                  <Upload className="w-8 h-8 text-eco-600 animate-bounce" />
                </div>
                <h4 className="font-bold text-slate-700 text-center mb-1">
                  Upload or capture waste photo
                </h4>
                <p className="text-xs text-slate-400 mb-6 text-center max-w-xs">
                  Drag and drop files here, or click to upload from folder / use camera.
                </p>
                <label className="py-2.5 px-6 bg-eco-600 hover:bg-eco-700 text-white font-bold rounded-xl text-sm shadow-md shadow-eco-600/10 cursor-pointer transition-colors">
                  Choose Photo
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileSelect} 
                  />
                </label>
              </div>
            )}

            {/* PREVIEW & CLASSIFICATION FORM */}
            {imagePreview && !classification && !saleResult && (
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100 border border-slate-200">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={resetScanner}
                    className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl backdrop-blur-sm transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {classifyError && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                    <p>{classifyError}</p>
                  </div>
                )}

                <button
                  onClick={handleClassify}
                  disabled={classifying}
                  className="w-full py-3.5 bg-eco-600 hover:bg-eco-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {classifying ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing materials...</span>
                    </>
                  ) : (
                    <>
                      <Leaf className="w-4.5 h-4.5" />
                      <span>Classify with AI</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* CLASSIFICATION RESULT & SALE LOGGING FORM */}
            {classification && !saleResult && (
              <div className="space-y-6">
                <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <img 
                    src={imagePreview} 
                    alt="Scanned waste" 
                    className="w-20 h-20 rounded-xl object-cover border border-slate-200" 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase font-extrabold tracking-wider text-eco-600 bg-eco-50 px-2 py-0.5 rounded-full border border-eco-100">
                        Classified
                      </span>
                      <button 
                        onClick={resetScanner}
                        className="text-xs text-slate-400 hover:text-slate-600 font-semibold flex items-center gap-0.5"
                      >
                        <RefreshCcw className="w-3 h-3" />
                        Scan new
                      </button>
                    </div>
                    <h4 className="text-lg font-extrabold text-slate-800 mt-1 capitalize">
                      {classification.label}
                    </h4>
                    
                    {/* Confidence Meter */}
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                        <span>Confidence</span>
                        <span>{parseFloat(classification.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-eco-500 h-full rounded-full" 
                          style={{ width: `${classification.confidence * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Classification Coefficient Badges */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Price Value</span>
                    <span className="text-sm font-extrabold text-slate-800 mt-0.5">₹{classification.price_per_kg.toFixed(2)} <span className="text-xs font-medium text-slate-400">/ kg</span></span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CO₂ Coefficient</span>
                    <span className="text-sm font-extrabold text-emerald-700 mt-0.5">{classification.co2_per_kg.toFixed(2)} <span className="text-xs font-medium text-slate-400">kg/kg</span></span>
                  </div>
                </div>

                {/* Sale submit form (Only for Picker role. For buyers, we can hide or allow mocking) */}
                <form onSubmit={handleSaleSubmit} className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="font-bold text-slate-700 text-sm">
                    {user?.role === 'picker' ? 'Record Sale to Buyer' : 'Simulate Sale'}
                  </h4>
                  
                  {saleError && (
                    <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                      <p>{saleError}</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Weight of material (in kilograms)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="e.g. 5.5"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 pr-12 text-sm text-slate-800 placeholder-slate-400 font-bold focus:outline-none focus:ring-2 focus:ring-eco-500"
                      />
                      <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 text-xs font-extrabold">
                        KG
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={selling}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {selling ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Logging transaction...</span>
                      </>
                    ) : (
                      <>
                        <DollarSign className="w-4 h-4" />
                        <span>{user?.role === 'picker' ? 'Complete & Record Sale' : 'Complete Simulation'}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* SALE TRANSACTION SUCCESS SCREEN */}
            {saleResult && (
              <div className="text-center py-4 space-y-6">
                <div className="inline-flex p-3 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                  <CheckCircle className="w-10 h-10 animate-scale-up" />
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-slate-800">
                    Sale Logged Successfully!
                  </h4>
                  <p className="text-slate-500 text-sm mt-1">
                    Your recycling transaction has been recorded in the ledger.
                  </p>
                </div>

                {/* Reciept */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 text-left max-w-sm mx-auto space-y-4">
                  <div className="flex justify-between items-center text-xs pb-3 border-b border-dashed border-slate-200">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Item Receipt</span>
                    <span className="font-extrabold text-slate-700 capitalize">{saleResult.material}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantity</span>
                      <span className="font-extrabold text-slate-800">{saleResult.weight_kg.toFixed(2)} kg</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Price / KG</span>
                      <span className="font-extrabold text-slate-800">₹{saleResult.price_per_kg.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Earnings</span>
                      <span className="font-extrabold text-emerald-600 text-base">₹{saleResult.earnings.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CO₂ Saved</span>
                      <span className="font-extrabold text-eco-700">{saleResult.co2_saved_kg.toFixed(2)} kg</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={resetScanner}
                  className="px-6 py-2.5 bg-eco-600 hover:bg-eco-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors"
                >
                  Scan Another Item
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Right Side: Geolocation & Nearby Buyers */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-6">
            
            {/* Card Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl">
                  <Building className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  Nearby Recycling Buyers
                </h3>
              </div>
              <button 
                onClick={requestLocation}
                disabled={loadingBuyers}
                title="Refresh coordinates"
                className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-xl border border-slate-100 transition-colors"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* GEO ERROR */}
            {geoError && (
              <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 text-xs">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-amber-500 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold">Location Error</p>
                  <p className="mt-0.5">{geoError}</p>
                  <button 
                    onClick={requestLocation}
                    className="text-amber-700 hover:underline font-bold mt-1.5 flex items-center gap-1"
                  >
                    <Compass className="w-3 h-3" /> Retry permissions
                  </button>
                </div>
              </div>
            )}

            {/* LOADER */}
            {loadingBuyers && (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 space-y-3">
                <div className="w-8 h-8 border-3 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-xs font-semibold">Locating nearby recycling centers...</p>
              </div>
            )}

            {/* BUYERS LIST */}
            {!loadingBuyers && buyers.length > 0 ? (
              <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                {buyers.map((buyer, index) => (
                  <div 
                    key={index} 
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all duration-200 flex gap-3.5 items-start"
                  >
                    <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl mt-0.5">
                      <Building className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-extrabold text-sm text-slate-800 truncate">
                          {buyer.shop_name}
                        </h4>
                        <span className="text-[10px] font-extrabold text-slate-500 shrink-0 bg-slate-200/60 px-2 py-0.5 rounded-full">
                          {buyer.distance_metres < 1000 
                            ? `${buyer.distance_metres}m` 
                            : `${(buyer.distance_metres / 1000).toFixed(1)}km`}
                        </span>
                      </div>
                      
                      {/* Accepted Materials */}
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {buyer.materials_accepted.map((material, idx) => (
                          <span 
                            key={idx} 
                            className="text-[9px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded-md"
                          >
                            {material}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !loadingBuyers && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50 p-4">
                  <MapPin className="w-8 h-8 text-slate-300 mb-2" />
                  <h4 className="font-bold text-slate-600 text-sm">No buyers nearby</h4>
                  <p className="text-[11px] text-slate-400 max-w-[200px] mt-1">
                    Allow location access or run the backend mock to view nearby buyers listings.
                  </p>
                </div>
              )
            )}

            {/* Details Footer */}
            <div className="mt-5 p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100 flex items-start gap-2.5">
              <Compass className="w-4 h-4 text-slate-400 mt-0.5" />
              <p className="text-[10px] leading-relaxed text-slate-500">
                Buyers lists are sorted by proximity. Materials listed reflect which recyclables the buyer shop offers exchange cash for.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default PickerHome;
