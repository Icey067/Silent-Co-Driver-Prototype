import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Upload, Play, Loader2, Mic, Square, FileAudio, AlertCircle } from 'lucide-react';
import axios from 'axios';
import WaveSurfer from 'wavesurfer.js';
import { getStressColor, getStressLevel } from '../utils/colors';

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
  isDemo?: boolean;
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const UnifiedDriverPanel: React.FC<Props> = ({
  status,
  stressScore,
  transcript,
  confidenceScore,
  mechanicalKeywords = [],
  stressKeywords = [],
  recommendedResponse,
  onAnalysisResult,
  isDemo = false
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [flagged, setFlagged] = useState<'confirmed' | 'incorrect' | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);

  // Recording elapsed-time counter
  useEffect(() => {
    if (!isRecording) {
      setRecordSeconds(0);
      return;
    }
    const interval = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const runAnalysis = useCallback(
    async (file: File) => {
      setLoading(true);
      setErrorMsg(null);
      setFlagged(null);
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await axios.post(`/api/analyze-radio`, formData);
        onAnalysisResult(res.data);
      } catch (err: any) {
        console.error('Error analyzing audio:', err);
        setErrorMsg(
          err.response?.data?.detail || err.response?.data?.error || err.message || 'Analysis failed'
        );
      } finally {
        setLoading(false);
      }
    },
    [onAnalysisResult]
  );

  const acceptFile = useCallback(
    (file: File) => {
      setSelectedFile(file);
      setErrorMsg(null);
      if (wavesurfer.current) {
        wavesurfer.current.load(URL.createObjectURL(file));
      }
    },
    []
  );

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], 'live_recording.webm', { type: 'audio/webm' });
        setSelectedFile(audioFile);

        if (wavesurfer.current) {
          wavesurfer.current.load(URL.createObjectURL(audioBlob));
        }

        stream.getTracks().forEach((track) => track.stop());
        await runAnalysis(audioFile);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setErrorMsg('Microphone access denied — allow mic permission to record live radio.');
    }
  };

  useEffect(() => {
    if (waveformRef.current) {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: 'rgba(255,255,255,0.18)',
        progressColor: getStressColor(stressScore),
        cursorColor: 'transparent',
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 40,
      });

      return () => {
        wavesurfer.current?.destroy();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    wavesurfer.current?.setOptions({ progressColor: getStressColor(stressScore) });
  }, [stressScore]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      acceptFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      acceptFile(file);
    } else if (file) {
      setErrorMsg('Unsupported file — drop an audio clip (.wav / .mp3 / .webm).');
    }
  };

  const handleAnalyze = () => {
    if (selectedFile && !loading) runAnalysis(selectedFile);
  };

  const scoreNum =
    stressScore !== undefined && stressScore !== null ? Number(stressScore) || 0 : null;
  const scorePercent = Math.min(10, scoreNum ?? 0) * 10;
  const R = 28;
  const CIRC = 2 * Math.PI * R;

  const renderTranscript = () => {
    if (status === 'ESTIMATING')
      return <span className="text-yellow-400/90">{'>'} AI RATE LIMIT EXCEEDED. EDGE FALLBACK ACTIVE.</span>;
    if (!transcript) return <span className="text-white/30">{'>'} AWAITING SIGNAL…</span>;

    const allKeywords = [...mechanicalKeywords, ...stressKeywords].filter(Boolean);
    if (allKeywords.length === 0) return `> ${transcript}`;

    const parts = transcript.split(/(\b[\w']+\b)/g);
    return (
      <>
        {'> '}
        {parts.map((part, index) => {
          const lowerPart = part.toLowerCase();
          if (mechanicalKeywords.some((k) => k.toLowerCase() === lowerPart)) {
            return (
              <mark key={index} className="text-blue-300 font-bold bg-blue-500/15 px-1 rounded no-underline">
                {part}
              </mark>
            );
          }
          if (stressKeywords.some((k) => k.toLowerCase() === lowerPart)) {
            return (
              <mark key={index} className="text-red-300 font-bold bg-red-500/15 px-1 rounded no-underline">
                {part}
              </mark>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </>
    );
  };

  const handleLoadDemo = async (demoName: string) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const response = await fetch(`/${demoName}.wav`);
      const blob = await response.blob();
      const file = new File([blob], `${demoName}.wav`, { type: 'audio/wav' });

      setSelectedFile(file);
      if (wavesurfer.current) {
        wavesurfer.current.load(URL.createObjectURL(file));
      }

      // In demo mode, skip the backend and play back a canned analysis
      if (isDemo) {
        setTimeout(() => {
          setFlagged(null);
          onAnalysisResult({
            transcript: "I've got no grip on the rear, the tires are completely gone. We need to box this lap.",
            status: 'STRESSED',
            stress_score: 8.5,
            confidence_score: 92,
            driver_feedback_category: 'Tire Degradation',
            actionable_insight: 'Critical rear grip loss reported. Prepare for immediate pit stop.',
            tactical_intent: 'Box this lap for fresh tires.',
            recommended_response: 'Copy that, box box. We are ready for you.',
            mechanical_keywords: ['grip', 'tires'],
            stress_keywords: ['gone'],
            mean_energy: 0.85,
            pitch_variance: 120.4,
          });
          setLoading(false);
        }, 1200);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post(`/api/analyze-radio`, formData);
      setFlagged(null);
      onAnalysisResult(res.data);
    } catch (err: any) {
      console.error('Error loading demo audio:', err);
      setErrorMsg('Failed to load or analyze demo audio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="console-card flex flex-col gap-4 p-5 overflow-y-auto custom-scrollbar flex-1 min-h-0">
      {/* stress-tinted top hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] rounded-t-2xl transition-colors duration-700"
        style={{ backgroundImage: `linear-gradient(to right, transparent, ${getStressColor(stressScore)}B3, transparent)` }}
      />

      {/* ── Input controls ── */}
      {!isDemo ? (
        <div className="flex flex-col gap-3">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex items-center gap-3 rounded-xl p-3 cursor-pointer border border-dashed transition-all ${
              isDragging
                ? 'border-lime-400/70 bg-lime-400/10'
                : selectedFile
                  ? 'border-solid border-white/15 bg-white/[0.04]'
                  : 'border-white/15 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.05]'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-none">
              {selectedFile ? (
                <FileAudio className="w-4 h-4 text-lime-400" />
              ) : (
                <Upload className="w-4 h-4 text-white/60" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/85 truncate font-mono">
                {selectedFile ? selectedFile.name : 'Drop driver radio audio here'}
              </p>
              <p className="text-[10px] text-white/40 font-mono mt-0.5">
                {selectedFile
                  ? formatBytes(selectedFile.size)
                  : '.wav · .mp3 · .webm — or click to browse'}
              </p>
            </div>
            <input type="file" accept="audio/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div className="flex gap-2.5">
            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || loading}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase transition-all ${
                !selectedFile || loading
                  ? 'bg-white/5 text-white/40 cursor-not-allowed border border-white/10'
                  : 'bg-lime-400 hover:bg-lime-300 text-black shadow-glow-sm active:scale-[0.98]'
              }`}
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>

            <button
              title="Record live radio"
              onClick={toggleRecording}
              disabled={loading}
              className={`flex-none flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs tracking-widest uppercase transition-all border ${
                isRecording
                  ? 'text-red-300 bg-red-500/10 border-red-500/50 animate-pulse'
                  : 'text-white/80 bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              {isRecording ? <Square className="w-3 h-3" /> : <Mic className="w-3.5 h-3.5" />}
              {isRecording ? (
                <span className="tabular-nums">
                  {String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:
                  {String(recordSeconds % 60).padStart(2, '0')}
                </span>
              ) : (
                'Live'
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <span className="label-kicker">Select Demo Radio Log</span>
          <button
            onClick={() => handleLoadDemo('lap1')}
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full bg-lime-400 hover:bg-lime-300 disabled:opacity-50 transition-colors py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-widest text-black"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            Load Lap 1 Radio
          </button>
        </div>
      )}

      {/* Inline error — replaces blocking alert() */}
      {errorMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300">
          <AlertCircle className="w-3.5 h-3.5 mt-px flex-none" />
          <p className="text-[11px] font-mono leading-relaxed break-words">{errorMsg}</p>
        </div>
      )}

      {/* Waveform */}
      <div
        className="w-full cursor-pointer group relative"
        onClick={() => wavesurfer.current?.playPause()}
        title="Click to play / pause"
      >
        <div ref={waveformRef} className="w-full" />
        {!selectedFile && !loading && (
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono uppercase tracking-[0.3em] text-white/25 pointer-events-none group-hover:text-white/40 transition-colors">
            Waveform idle
          </span>
        )}
      </div>

      {/* ── Stress gauge + status ── */}
      <div className="flex items-center gap-4 px-1">
        <div className="relative flex-none">
          <svg width="64" height="64" viewBox="0 0 72 72" className="-rotate-90">
            <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              stroke={getStressColor(stressScore)}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - scorePercent / 100)}
              style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-black text-white leading-none tabular-nums">
              {scoreNum ?? '—'}
            </span>
            <span className="text-[8px] font-mono text-white/35 tracking-widest">/ 10</span>
          </div>
        </div>

        <div className="min-w-0">
          <p className="label-kicker mb-1">Driver Status</p>
          <div className="flex items-center gap-3 flex-wrap">
            <p
              className="font-display text-xl font-bold uppercase tracking-wider truncate transition-colors duration-500"
              style={{ color: getStressColor(stressScore) }}
            >
              {status || 'Standby'}
            </p>
            {status && status !== 'ESTIMATING' && (
              <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setFlagged('confirmed')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                    flagged === 'confirmed'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                  }`}
                >
                  ✓ Confirm
                </button>
                <button
                  onClick={() => setFlagged('incorrect')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                    flagged === 'incorrect'
                      ? 'bg-red-500/20 border-red-500 text-red-400'
                      : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                  }`}
                >
                  ✗ Flag
                </button>
              </div>
            )}
          </div>
          {confidenceScore !== undefined && (
            <div className="mt-1.5 flex items-center gap-2">
              <div className="w-20 h-1 rounded-full bg-black/60 overflow-hidden">
                <div
                  className="h-full bg-lime-400/80 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.max(0, Number(confidenceScore)))}%` }}
                />
              </div>
              <p className="text-[10px] text-white/40 font-mono">
                Confidence {confidenceScore}% ({confidenceScore > 80 ? 'High' : confidenceScore > 50 ? 'Medium' : 'Low'})
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI Recommended Response */}
      {recommendedResponse && (
        <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.06] p-3">
          <p className="label-kicker !text-sky-400/80 mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            AI Recommended Comms
          </p>
          <p className="text-xs text-sky-100/90 leading-relaxed font-mono italic">
            “{recommendedResponse}”
          </p>
        </div>
      )}

      {/* Transcript + keyword legend */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
        <div className="flex items-center justify-between mb-2 gap-2">
          <p className="label-kicker flex items-center gap-2 whitespace-nowrap">
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse-glow transition-colors duration-500"
              style={{ backgroundColor: getStressColor(stressScore) }}
            />
            Radio Comm
          </p>
          {(mechanicalKeywords.length > 0 || stressKeywords.length > 0) && (
            <div className="flex items-center gap-2 text-[9px] font-mono uppercase tracking-wider">
              {mechanicalKeywords.length > 0 && (
                <span className="text-blue-400/80">■ Mech ×{mechanicalKeywords.length}</span>
              )}
              {stressKeywords.length > 0 && (
                <span className="text-red-400/80">■ Stress ×{stressKeywords.length}</span>
              )}
            </div>
          )}
        </div>
        <p className="text-sm text-white/90 leading-relaxed font-mono min-h-[3rem]">
          {renderTranscript()}
        </p>
        {status === 'ESTIMATING' && (
          <p className="mt-2 text-[10px] font-mono text-white/35">
            Edge DSP fallback active · stress level estimated at “{getStressLevel(stressScore)}”
          </p>
        )}
      </div>
    </div>
  );
};

export default UnifiedDriverPanel;
