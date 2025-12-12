import React, { useState, useRef } from 'react';
import { Clock, Coffee, Trash2, Plus, Minus, History, RotateCcw, Palette, X } from 'lucide-react';

// Glass Component for the "Liquid Glass" effect
const GlassCard = ({ children, className = "", style = {} }) => (
  <div 
    className={`backdrop-blur-xl bg-white/10 border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] rounded-3xl overflow-hidden relative ${className}`}
    style={style}
  >
    {/* Subtle gloss reflection */}
    <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
    {children}
  </div>
);

const Button = ({ onClick, children, variant = "primary", className = "", disabled = false, style = {} }) => {
  const variants = {
    primary: "bg-indigo-500/80 hover:bg-indigo-500 border border-indigo-400/50 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)] backdrop-blur-md",
    secondary: "bg-white/5 hover:bg-white/10 border border-white/10 text-white hover:border-white/30",
    danger: "bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30",
    icon: "bg-black/20 hover:bg-white/10 text-white border border-white/5 active:scale-95 active:bg-white/20"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`px-4 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed shadow-none' : ''}`}
    >
      {children}
    </button>
  );
};

export default function App() {
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [breakDuration, setBreakDuration] = useState(30);
  const [history, setHistory] = useState([]);
  
  // Theme State
  const [hue, setHue] = useState(0);
  const [showThemeControls, setShowThemeControls] = useState(false);

  // References
  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);
  
  // Dynamic Style for Theme
  const themeStyle = { filter: `hue-rotate(${hue}deg)` };

  const calculateHours = (start, end, breakMins) => {
    if (!start || !end) return { hours: 0, minutes: 0, decimal: 0, error: null };

    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);

    let startTotalMins = startH * 60 + startM;
    let endTotalMins = endH * 60 + endM;

    if (endTotalMins < startTotalMins) {
      endTotalMins += 24 * 60;
    }

    const durationMins = endTotalMins - startTotalMins - breakMins;

    if (durationMins < 0) {
      return { hours: 0, minutes: 0, decimal: 0, error: "Negative time" };
    }

    const hours = Math.floor(durationMins / 60);
    const minutes = durationMins % 60;
    const decimal = (durationMins / 60).toFixed(2);

    return { hours, minutes, decimal, error: null };
  };

  const currentResult = calculateHours(startTime, endTime, breakDuration);

  const addToHistory = () => {
    if (currentResult.error) return;
    
    const newEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      start: startTime,
      end: endTime,
      breakTime: breakDuration,
      totalDecimal: parseFloat(currentResult.decimal),
      totalDisplay: `${currentResult.hours}h ${currentResult.minutes}m`
    };

    setHistory([newEntry, ...history]);
  };

  const clearHistory = () => setHistory([]);
  const removeEntry = (id) => setHistory(history.filter(h => h.id !== id));

  const totalWeeklyHours = history.reduce((acc, curr) => acc + curr.totalDecimal, 0).toFixed(2);

  const setStandardDay = () => {
    setStartTime("09:00");
    setEndTime("17:00");
    setBreakDuration(60);
  };

  const incrementBreak = () => setBreakDuration(prev => prev + 5);
  const decrementBreak = () => setBreakDuration(prev => Math.max(0, prev - 5));

  const openPicker = (ref) => {
    try {
      if (ref.current) {
        if (ref.current.showPicker) {
          ref.current.showPicker();
        } else {
          ref.current.focus();
        }
      }
    } catch (err) {
      console.log("Picker not supported", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden relative transition-colors duration-500">
      
      {/* Ambient background glows - Controlled by Hue Slider */}
      {/* Fixed: Moved style to a real container div instead of 'contents' so filter applies */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={themeStyle}>
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[100px] transition-colors duration-500" />
        <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px] transition-colors duration-500" />
        <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] bg-indigo-500/20 rounded-full blur-[80px] transition-colors duration-500" />
      </div>

      {/* Theme Control Toggle */}
      <div className="absolute top-4 right-4 z-50">
        <button 
          onClick={() => setShowThemeControls(!showThemeControls)}
          className="p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all backdrop-blur-md"
        >
          {showThemeControls ? <X className="w-5 h-5 text-white" /> : <Palette className="w-5 h-5 text-white" style={themeStyle} />}
        </button>
      </div>

      {/* Theme Control Panel */}
      {showThemeControls && (
         <div className="absolute top-20 right-4 z-50 w-64 animate-in fade-in slide-in-from-top-4 duration-200">
            <GlassCard className="p-4 backdrop-blur-2xl">
              <label className="text-xs font-bold text-white/80 uppercase tracking-widest mb-3 block">
                Color Theme
              </label>
              <input
                type="range"
                min="0"
                max="360"
                value={hue}
                onChange={(e) => setHue(Number(e.target.value))}
                className="w-full h-2 bg-gradient-to-r from-red-500 via-green-500 to-blue-500 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-2 text-[10px] text-white/50 font-mono">
                <span>Default</span>
                <span>{hue}°</span>
              </div>
            </GlassCard>
         </div>
      )}

      <div className="relative max-w-md mx-auto p-6 md:p-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2 pt-4">
          <div 
            className="inline-flex items-center justify-center p-4 bg-white/5 border border-white/10 rounded-full shadow-[0_0_40px_rgba(99,102,241,0.3)] backdrop-blur-md mb-2 transition-all duration-300"
            style={themeStyle}
          >
            <Clock className="w-8 h-8 text-indigo-300" />
          </div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 tracking-tight">
            Time<span className="font-light text-indigo-300" style={themeStyle}>Keeper</span>
          </h1>
        </div>

        {/* Main Glass Calculator */}
        <GlassCard className="p-8">
          <div className="space-y-8">
            
            {/* Time Inputs */}
            <div className="grid grid-cols-2 gap-6">
              
              <div 
                className="space-y-3 group cursor-pointer"
                onClick={() => openPicker(startTimeRef)}
              >
                <label 
                  className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-2 group-hover:text-indigo-100 transition-colors pointer-events-none"
                  style={themeStyle}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" style={{ filter: 'none' }}></div>
                  Start
                </label>
                <div className="relative">
                  <div className="absolute inset-0 z-20" />
                  <input
                    ref={startTimeRef}
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full p-4 bg-black/20 border border-white/10 rounded-2xl focus:border-indigo-400/50 focus:bg-black/40 focus:shadow-[0_0_20px_rgba(99,102,241,0.1)] outline-none text-2xl font-light text-white transition-all text-center group-hover:bg-black/30 group-hover:border-white/20"
                    style={{ borderColor: hue !== 0 ? 'rgba(255,255,255,0.1)' : undefined }} 
                  />
                </div>
              </div>

              <div 
                className="space-y-3 group cursor-pointer"
                onClick={() => openPicker(endTimeRef)}
              >
                <label 
                  className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-2 group-hover:text-indigo-100 transition-colors pointer-events-none"
                  style={themeStyle}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]" style={{ filter: 'none' }}></div>
                  End
                </label>
                <div className="relative">
                  <div className="absolute inset-0 z-20" />
                  <input
                    ref={endTimeRef}
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full p-4 bg-black/20 border border-white/10 rounded-2xl focus:border-indigo-400/50 focus:bg-black/40 focus:shadow-[0_0_20px_rgba(99,102,241,0.1)] outline-none text-2xl font-light text-white transition-all text-center group-hover:bg-black/30 group-hover:border-white/20"
                  />
                </div>
              </div>

            </div>

            {/* Break Input */}
            <div className="space-y-4">
               <label 
                className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-2"
                style={themeStyle}
              >
                <Coffee className="w-4 h-4 text-orange-300" style={{ filter: 'none' }} />
                Break Duration
              </label>
              <div className="flex items-center justify-between bg-black/20 p-2 rounded-2xl border border-white/10">
                <Button variant="icon" onClick={decrementBreak} className="w-14 h-14 !rounded-xl">
                  <Minus className="w-6 h-6" />
                </Button>
                
                <div className="flex-1 text-center">
                  <div className="flex items-center justify-center gap-1">
                     <input
                      type="number"
                      value={breakDuration}
                      onChange={(e) => setBreakDuration(Math.max(0, Number(e.target.value)))}
                      className="w-20 bg-transparent text-center text-3xl font-light text-white outline-none border-b border-transparent focus:border-indigo-400/50 transition-all p-0 m-0"
                    />
                    <span 
                      className="text-indigo-200 text-sm font-bold uppercase tracking-widest mt-2"
                      style={themeStyle}
                    >min</span>
                  </div>
                </div>

                <Button variant="icon" onClick={incrementBreak} className="w-14 h-14 !rounded-xl">
                   <Plus className="w-6 h-6" />
                </Button>
              </div>
            </div>

            {/* Results Display */}
            <div 
              className={`relative p-6 rounded-3xl overflow-hidden transition-all duration-500 ${currentResult.error ? 'bg-red-900/20 border border-red-500/30' : 'bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-white/10'}`}
              style={!currentResult.error ? themeStyle : {}}
            >
              
              {!currentResult.error && <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-indigo-500/40 blur-[50px] rounded-full" />}
              
              {currentResult.error ? (
                <div className="text-center text-red-200 font-medium py-2">
                  ⚠️ {currentResult.error}
                </div>
              ) : (
                <div className="relative z-10 flex justify-between items-end">
                  <div>
                    <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">Total Hours</p>
                    <div className="text-5xl font-thin tracking-tight text-white drop-shadow-lg">
                      {currentResult.hours}<span className="text-2xl text-white/50 font-light ml-1">h</span> {currentResult.minutes}<span className="text-2xl text-white/50 font-light ml-1">m</span>
                    </div>
                  </div>
                  <div className="text-right">
                     <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-1">Decimal</p>
                     <p className="text-3xl font-mono text-indigo-300 font-medium drop-shadow-md">{currentResult.decimal}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button variant="secondary" onClick={setStandardDay}>
                <RotateCcw className="w-4 h-4" /> Reset
              </Button>
              <Button onClick={addToHistory} disabled={!!currentResult.error} style={themeStyle}>
                <Plus className="w-5 h-5" /> Log Day
              </Button>
            </div>

          </div>
        </GlassCard>

        {/* History / Weekly Log */}
        {history.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between px-4 mb-4">
              <h2 className="text-lg font-bold text-white/90 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-400" style={themeStyle} />
                History
              </h2>
              <button 
                onClick={clearHistory}
                className="text-xs font-bold text-red-300/80 hover:text-red-200 px-3 py-1.5 hover:bg-red-500/10 rounded-full transition-colors"
              >
                Clear All
              </button>
            </div>

            <GlassCard>
              <div className="divide-y divide-white/5">
                {history.map((entry) => (
                  <div key={entry.id} className="p-5 flex items-center justify-between hover:bg-white/5 transition-colors group relative overflow-hidden">
                    <div className="relative z-10">
                      <p className="font-bold text-white text-sm">{entry.date}</p>
                      <p className="text-xs text-white/40 mt-1 font-mono">
                        {entry.start} - {entry.end} <span className="mx-1 text-white/20">|</span> -{entry.breakTime}m
                      </p>
                    </div>
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="text-right">
                        <span className="block font-bold text-indigo-300 text-lg shadow-indigo-500/50 drop-shadow-sm" style={themeStyle}>{entry.totalDisplay}</span>
                      </div>
                      <button 
                        onClick={() => removeEntry(entry.id)}
                        className="p-2 text-white/20 hover:text-red-300 hover:bg-red-500/20 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                
                {/* Total Footer */}
                <div className="bg-white/5 p-5 flex justify-between items-center backdrop-blur-md">
                  <span className="font-bold text-indigo-200 uppercase text-xs tracking-widest" style={themeStyle}>Total Weekly Hours</span>
                  <span className="text-2xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{totalWeeklyHours}</span>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}