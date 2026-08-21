import React, { useEffect, useState, useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart2, Clock } from 'lucide-react';
import axios from 'axios';
import { getStressColor } from '../utils/colors';

interface Props {
  stressScore?: number;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(3);
  return `${m}:${s.padStart(6, '0')}`;
};

const TelemetryChart: React.FC<Props> = ({ stressScore = 0 }) => {
  const [data, setData] = useState<any[]>([]);

  const [sectors, setSectors] = useState({
    s1: 28.412,
    s2: 35.918,
    s3: 24.387,
    s2Diff: 0.8
  });

  useEffect(() => {
    // Simulate incoming live lap data every 4 seconds
    let currentLap = 1;
    
    const generateLapData = (lapNum: number) => {
      // Random stress between 1 and 9
      const lapStress = Math.floor(Math.random() * 9) + 1;
      // If stress is higher, lap time is generally higher (worse)
      const baseTime = 83.500;
      const penalty = (lapStress / 10) * 2.0; // up to 2 seconds worse
      const randomNoise = (Math.random() * 1.5) - 0.5; // -0.5 to 1.0
      const lapTime = baseTime + penalty + randomNoise;
      
      return {
        lap: lapNum,
        lap_time: Number(lapTime.toFixed(3)),
        stress_score: lapStress
      };
    };

    const initialData = [];
    // Generate last 20 laps
    for (let i = 0; i < 20; i++) {
      initialData.push(generateLapData(currentLap++));
    }
    
    setData(initialData);

    const interval = setInterval(() => {
      setData(prevData => {
        const newData = [...prevData.slice(1)];
        newData.push(generateLapData(currentLap++));
        return newData;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Simulate live sector data changing every 2.5 seconds
    const interval = setInterval(() => {
      setSectors({
        s1: 28.0 + Math.random() * 1.5,
        s2: 35.0 + Math.random() * 2.0,
        s3: 24.0 + Math.random() * 1.5,
        s2Diff: (Math.random() * 1.5) - 0.5
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const dynamicColor = getStressColor(stressScore);

  const deltaStats = useMemo(() => {
    if (!data || data.length === 0) return null;
    
    // We'll define "Calm" as stress_score < 5, "Stressed" as >= 5
    const calmLaps = data.filter(d => d.stress_score < 5);
    const stressedLaps = data.filter(d => d.stress_score >= 5);
    
    const avgCalm = calmLaps.length > 0 ? calmLaps.reduce((sum, d) => sum + d.lap_time, 0) / calmLaps.length : null;
    const avgStressed = stressedLaps.length > 0 ? stressedLaps.reduce((sum, d) => sum + d.lap_time, 0) / stressedLaps.length : null;
    
    // Fallbacks if we don't have enough data variation
    const displayAvgCalm = avgCalm !== null ? avgCalm : 84.300; // default 1:24.300
    const displayAvgStressed = avgStressed !== null ? avgStressed : (displayAvgCalm + 1.5); // default +1.5s
    
    const diff = displayAvgStressed - displayAvgCalm;
    
    return {
      calm: formatTime(displayAvgCalm),
      stressed: formatTime(displayAvgStressed),
      diff: diff > 0 ? `+${diff.toFixed(3)}s` : `${diff.toFixed(3)}s`
    };
  }, [data]);

  return (
    <div className="relative bg-black/40 border border-white/10 rounded-2xl p-6 h-full flex flex-col overflow-hidden backdrop-blur-xl">
      {/* glowing top border */}
      <div 
        className="absolute top-0 inset-x-0 h-[2px]" 
        style={{ backgroundImage: `linear-gradient(to right, transparent, ${dynamicColor}80, transparent)` }} 
      />

      {/* section header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center">
            <BarChart2 className="w-4 h-4 text-white/90" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white/90 tracking-wide">Telemetry Correlation</h2>
            <p className="text-[10px] text-white/50 tracking-widest uppercase font-mono">Live Data</p>
          </div>
        </div>

        {deltaStats && (
          <div className="flex flex-col items-end gap-2">
            <div className="flex flex-col items-end border border-white/10 px-4 py-2 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-3 h-3 text-white/60" />
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/60">Time Delta</span>
              </div>
              <div className="text-xs font-mono">
                <span className="text-white/60">Avg Calm Lap:</span> <span className="text-blue-400">{deltaStats.calm}</span> <span className="text-white/30">|</span> <span className="text-white/60">Avg Stressed Lap:</span> <span className="text-red-400">{deltaStats.stressed}</span> <span className="text-white/90 font-bold ml-1">({deltaStats.diff})</span>
              </div>
            </div>

            <div className="w-full flex items-center justify-between border border-white/10 rounded-lg bg-white/5 overflow-hidden">
              <div className="flex-1 px-3 py-1.5 border-r border-white/10 flex flex-col items-center">
                <span className="text-[9px] uppercase tracking-widest text-white/40 font-mono mb-0.5">Sector 1</span>
                <span className="text-xs font-mono text-white/90">{sectors.s1.toFixed(3)}</span>
              </div>
              <div className={`flex-1 px-3 py-1.5 border-r border-white/10 flex flex-col items-center ${sectors.s2Diff > 0 ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                <span className={`text-[9px] uppercase tracking-widest font-mono mb-0.5 flex items-center gap-1 ${sectors.s2Diff > 0 ? 'text-red-400/60' : 'text-green-400/60'}`}>
                  Sector 2 <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${sectors.s2Diff > 0 ? 'bg-red-500' : 'bg-green-500'}`} />
                </span>
                <span className={`text-xs font-mono ${sectors.s2Diff > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {sectors.s2.toFixed(3)} <span className="text-[9px] opacity-70">({sectors.s2Diff > 0 ? '+' : ''}{sectors.s2Diff.toFixed(3)}s)</span>
                </span>
              </div>
              <div className="flex-1 px-3 py-1.5 flex flex-col items-center">
                <span className="text-[9px] uppercase tracking-widest text-white/40 font-mono mb-0.5">Sector 3</span>
                <span className="text-xs font-mono text-white/90">{sectors.s3.toFixed(3)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* custom legend */}
      <div className="flex items-center gap-6 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-white/20" />
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">Lap Time</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-px" style={{ backgroundColor: dynamicColor }} />
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">Stress Level</span>
        </div>
      </div>

      {/* main chart container */}
      <div className="flex-1 w-full min-h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 16, left: 0, bottom: 20 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="rgba(255,255,255,0.25)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="1 4"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />

            <XAxis
              dataKey="lap"
              stroke="transparent"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'monospace' }}
              tickMargin={8}
              tickLine={false}
            />

            <YAxis
              yAxisId="left"
              domain={['dataMin', 'dataMax']}
              stroke="transparent"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'monospace' }}
              tickMargin={8}
              axisLine={false}
              tickLine={false}
              width={36}
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 10]}
              stroke="transparent"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'monospace' }}
              tickMargin={8}
              axisLine={false}
              tickLine={false}
              width={28}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.9)',
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#fff',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '12px',
                fontFamily: 'monospace',
              }}
              itemStyle={{ color: 'rgba(255,255,255,0.8)', padding: '2px 0' }}
              labelStyle={{ color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}
              cursor={{ fill: 'rgba(255,255,255,0.02)' }}
            />

            {/* lap time bars (keeping opacity low so it doesn't distract from the stress line) */}
            <Bar
              yAxisId="left"
              dataKey="lap_time"
              name="Lap Time"
              fill="url(#barGradient)"
              radius={[3, 3, 0, 0]}
              maxBarSize={40}
            />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="stress_score"
              name="Stress"
              stroke={dynamicColor}
              strokeWidth={3}
              dot={{ r: 4, fill: '#000', strokeWidth: 2, stroke: dynamicColor }}
              activeDot={{ r: 6, fill: '#fff', strokeWidth: 0 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TelemetryChart;
