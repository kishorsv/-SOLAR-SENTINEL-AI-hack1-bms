import React, { useState, useEffect } from 'react';
import { Sun, Sparkles } from 'lucide-react';

interface IntroLoaderProps {
  onComplete: () => void;
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Check if already shown in this browser session
    const hasSeenIntro = sessionStorage.getItem('solar_sentinel_intro_seen');
    if (hasSeenIntro) {
      onComplete();
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setFading(true);
          sessionStorage.setItem('solar_sentinel_intro_seen', 'true');
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 4;
      });
    }, 45);

    const handleSkip = () => {
      clearInterval(interval);
      sessionStorage.setItem('solar_sentinel_intro_seen', 'true');
      onComplete();
    };

    window.addEventListener('keydown', handleSkip);
    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleSkip);
    };
  }, [onComplete]);

  const handleManualSkip = () => {
    sessionStorage.setItem('solar_sentinel_intro_seen', 'true');
    onComplete();
  };

  return (
    <div
      onClick={handleManualSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03040A] text-[#F4F7FB] transition-opacity duration-500 cursor-pointer ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background radial glow */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-[#FF6A27]/10 blur-[120px] pointer-events-none" />

      {/* Orbital Ring & Solar Core */}
      <div className="relative flex items-center justify-center mb-8">
        {/* Outer orbital dotted ring */}
        <div className="w-28 h-28 rounded-full border border-[rgba(255,255,255,0.12)] border-dashed animate-spin-slow" />
        {/* Middle counter-rotating ring */}
        <div className="absolute w-20 h-20 rounded-full border border-[#48D8FF]/30 animate-spin-reverse" />
        {/* Inner pulsing sun core */}
        <div className="absolute w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF6A27] to-[#FFB14A] shadow-[0_0_30px_#FF6A27] flex items-center justify-center animate-pulse">
          <Sun className="w-6 h-6 text-[#03040A]" />
        </div>
      </div>

      {/* Brand title */}
      <div className="text-center space-y-2 relative z-10">
        <h1 className="text-sm font-extrabold font-mono tracking-[0.25em] text-[#F4F7FB] uppercase">
          SOLAR SENTINEL AI
        </h1>
        <p className="text-[10px] font-mono tracking-widest text-[#48D8FF] uppercase">
          INITIALIZING SPACE WEATHER INTELLIGENCE
        </p>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="w-48 mt-6 space-y-2">
        <div className="h-0.5 w-full bg-[#111A28] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#48D8FF] via-[#FF6A27] to-[#FFB14A] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-[#95A3B8]">
          <span>TELEMETRY_SYNC</span>
          <span>{progress}%</span>
        </div>
      </div>

      {/* Skip Hint */}
      <span className="absolute bottom-8 text-[9px] font-mono text-[#64748B] tracking-wider uppercase">
        Click or press any key to enter immediately
      </span>
    </div>
  );
};
