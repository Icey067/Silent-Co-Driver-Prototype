import React, { useState, useEffect, useRef } from 'react';
import { Upload, Play, Loader2 } from 'lucide-react';
import axios from 'axios';
import WaveSurfer from 'wavesurfer.js';
import { getStressColor } from '../utils/colors';

interface Props {
  status: string;
  stressScore: number;
  transcript: string;
  confidenceScore?: number;
  mechanicalKeywords?: string[];
  stressKeywords?: string[];
  actionableInsight?: string;
  recommendedResponse?: string;
  onAnalysisResult: (result: any) => void;
}

const UnifiedDriverPanel: React.FC<Props> = ({ 
  status, 
  stressScore, 
  transcript,
  confidenceScore,
  mechanicalKeywords = [],
  stressKeywords = [],
  recommendedResponse,
  onAnalysisResult 
}) => {
  const [loading, setLoading] = useState(false);
  const [flagged, setFlagged] = useState<'confirmed' | 'incorrect' | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (waveformRef.current) {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#4b5563', // gray-600
        progressColor: getStressColor(stressScore),
        cursorColor: 'transparent',
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 36,
      });

      return () => {
        wavesurfer.current?.destroy();
      };
    }
  }, []);

  useEffect(() => {
    if (wavesurfer.current) {
      wavesurfer.current.setOptions({
        progressColor: getStressColor(stressScore),
      });
    }
  }, [stressScore]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (wavesurfer.current) {
        const url = URL.createObjectURL(file);
        wavesurfer.current.load(url);
      }
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    try {
      const baseUrl = '/api';
      const res = await axios.post(`${baseUrl}/analyze-radio`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'ngrok-skip-browser-warning': 'true'
        },
      });
      setFlagged(null);
      onAnalysisResult(res.data);
    } catch (err: any) {
      console.error('Error analyzing audio:', err);
      const errorDetail = err.response?.data?.detail || err.message || 'Unknown error';
      alert(`Failed to analyze audio: ${errorDetail}`);
    } finally {
      setLoading(false);
    }
  };

  const stressColor = getStressColor(stressScore);
  const scorePercent = Math.min(10, stressScore) * 10;

  const renderTranscript = () => {
    if (!transcript) return '> AWAITING SIGNAL...';
    
    // Create a regex to match keywords. 
    // We'll split the transcript by word boundaries to match exact keywords if possible, 
    // or just use a simple regex replacer.
    const allKeywords = [...mechanicalKeywords, ...stressKeywords].filter(k => k);
    
    if (allKeywords.length === 0) return `> ${transcript}`;

    // A simpler way: split transcript by words and spaces
    const parts = transcript.split(/(\b[\w']+\b)/g);

    return (
      <>
        {'> '}
        {parts.map((part, index) => {
          const lowerPart = part.toLowerCase();
          if (mechanicalKeywords.some(k => k.toLowerCase() === lowerPart)) {
            return <span key={index} className="text-blue-400 font-bold bg-blue-500/10 px-1 rounded">{part}</span>;
          }
          if (stressKeywords.some(k => k.toLowerCase() === lowerPart)) {
            return <span key={index} className="text-red-400 font-bold bg-red-500/10 px-1 rounded">{part}</span>;
          }
          return <span key={index}>{part}</span>;
        })}
      </>
    );
  };

  return (
    <div className="relative bg-black/40 border border-white/10 rounded-2xl p-5 overflow-y-auto custom-scrollbar backdrop-blur-xl flex flex-col gap-4 flex-1 min-h-0">
      {/* cool glowing line at the top */}
      <div 
        className="absolute top-0 inset-x-0 h-[2px]" 
        style={{ backgroundImage: `linear-gradient(to right, transparent, ${stressColor}80, transparent)` }} 
      />

      {/* audio file picker and analyze button */}
      <div className="flex items-center gap-3">
        <label className="flex-1 flex items-center gap-3 border border-white/10 rounded-lg p-2 cursor-pointer hover:border-white/20 transition-colors bg-white/5">
          <Upload className="w-4 h-4 text-white/70 ml-1" />
          <span className="text-xs text-white/80 truncate flex-1 font-mono">
            {selectedFile ? selectedFile.name : 'NO_AUDIO_SRC'}
          </span>
          <span className="text-[10px] text-white/50 uppercase tracking-widest font-mono border border-white/10 px-2 py-1 rounded bg-black/50">
            BROWSE
          </span>
          <input type="file" accept="audio/*" onChange={handleFileChange} className="hidden" />
        </label>
        
        <button
          onClick={handleAnalyze}
          disabled={!selectedFile || loading}
          style={{ borderColor: selectedFile && !loading ? stressColor : 'rgba(255,255,255,0.1)' }}
          className={`flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-bold text-xs tracking-widest uppercase transition-all ${
            !selectedFile || loading
              ? 'text-white/40 bg-white/5 cursor-not-allowed border'
              : 'text-white bg-white/5 hover:bg-white/10 active:scale-95 border'
          }`}
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          {loading ? 'SYNC...' : 'ANALYZE'}
        </button>
      </div>

      {/* Waveform */}
      <div className="w-full">
        <div ref={waveformRef} className="w-full cursor-pointer" onClick={() => wavesurfer.current?.playPause()} />
      </div>

      {/* circular stress meter and driver status */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <div className="relative flex-none">
            <svg width="56" height="56" viewBox="0 0 72 72" className="rotate-[-90deg]">
              <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
              <circle
                cx="36" cy="36" r="28"
                fill="none"
                stroke={stressColor}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - scorePercent / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-black text-white">{stressScore || '—'}</span>
            </div>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-[0.4em] text-white/50 font-mono mb-1">Status</p>
            <div className="flex items-center gap-4">
              <p className="text-xl font-black uppercase tracking-wider" style={{ color: stressColor }}>
                {status || 'Standby'}
              </p>
              {status && (
                <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setFlagged('confirmed')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${flagged === 'confirmed' ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20'}`}
                  >
                    ✓ Confirm
                  </button>
                  <button 
                    onClick={() => setFlagged('incorrect')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${flagged === 'incorrect' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20'}`}
                  >
                    ✗ Flag as Incorrect
                  </button>
                </div>
              )}
            </div>
            {confidenceScore !== undefined && (
               <p className="text-[10px] text-white/40 font-mono mt-1">
                 Confidence: {confidenceScore}% ({confidenceScore > 80 ? 'High' : confidenceScore > 50 ? 'Medium' : 'Low'})
               </p>
            )}
          </div>
        </div>
      </div>

      {/* radio transcript display */}
      <div className="border border-white/10 rounded-lg p-3 bg-white/[0.02]">
        <p className="text-[9px] uppercase tracking-[0.4em] text-white/50 font-mono mb-2 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: stressColor }} />
          Radio Comm
        </p>
        <p className="text-sm text-white/90 leading-relaxed font-mono">
          {renderTranscript()}
        </p>
      </div>

      {/* AI Recommended Response */}
      {recommendedResponse && (
        <div className="border border-blue-500/20 rounded-lg p-3 bg-blue-500/5">
          <p className="text-[9px] uppercase tracking-[0.4em] text-blue-400 font-mono mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            AI Recommended Comms
          </p>
          <p className="text-xs text-blue-100/90 leading-relaxed font-mono italic">
            "{recommendedResponse}"
          </p>
        </div>
      )}
    </div>
  );
};

export default UnifiedDriverPanel;
