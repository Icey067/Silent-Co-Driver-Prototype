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
import { Activity } from 'lucide-react';
import { getStressColor } from '../utils/colors';

interface Props {
  stressScore?: number;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
};

interface TooltipEntry {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; name: string }>;
  label?: number;
}

const ChartTooltip: React.FC<TooltipEntry> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const stress = payload.find((p) => p.dataKey === 'stress_score')?.value ?? 0;
  const lapTime = payload.find((p) => p.dataKey === 'lap_time')?.value ?? 0;
  const color = getStressColor(stress);

  return (
    <div className="glass-panel rounded-lg px-3.5 py-2.5 font-mono text-[11px]">
      <p className="text-white/40 uppercase tracking-widest text-[9px] mb-1.5">Lap {label}</p>
      <div className="flex items-center gap-2 text-white/85">
        <span className="text-white/40">Time</span>
        <span className="tabular-nums">{formatTime(lapTime)}</span>
      </div>
      <div className="flex items-center gap-2 mt-0.5">
        <span className="text-white/40">Stress</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
          <span className="tabular-nums" style={{ color }}>
            {stress}/10
          </span>
        </span>
      </div>
    </div>
  );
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
      const lapStress = Math.floor(Math.random() * 9) + 1;
      // Higher stress generally costs lap time (up to ~2s)
      const baseTime = 83.5;
      const penalty = (lapStress / 10) * 2.0;
      const randomNoise = Math.random() * 1.5 - 0.5;
      const lapTime = baseTime + penalty + randomNoise;

      return {
        lap: lapNum,
        lap_time: Number(lapTime.toFixed(3)),
        stress_score: lapStress
      };
    };

    const initialData = [];
    for (let i = 0; i < 20; i++) {
      initialData.push(generateLapData(currentLap++));
    }
    setData(initialData);

    const interval = setInterval(() => {
      setData((prevData) => {
        const newData = prevData.slice(1);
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
        s2Diff: Math.random() * 1.5 - 0.5
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const dynamicColor = getStressColor(stressScore);

  const deltaStats = useMemo(() => {
    if (!data || data.length === 0) return null;

    const calmLaps = data.filter((d) => d.stress_score < 5);
    const stressedLaps = data.filter((d) => d.stress_score >= 5);

    const avgCalm = calmLaps.length > 0 ? calmLaps.reduce((sum, d) => sum + d.lap_time, 0) / calmLaps.length : null;
    const avgStressed =
      stressedLaps.length > 0 ? stressedLaps.reduce((sum, d) => sum + d.lap_time, 0) / stressedLaps.length : null;

    const displayAvgCalm = avgCalm !== null ? avgCalm : 84.3;
    const displayAvgStressed = avgStressed !== null ? avgStressed : displayAvgCalm + 1.5;
    const diff = displayAvgStressed - displayAvgCalm;

    return {
      calm: formatTime(displayAvgCalm),
      stressed: formatTime(displayAvgStressed),
      diff: `${diff >= 0 ? '+' : ''}${diff.toFixed(3)}s`
    };
  }, [data]);

  return (
    <div className="console-card p-5 md:p-6 h-full flex flex-col overflow-hidden">
      {/* stress-tinted top hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] rounded-t-2xl transition-colors duration-700"
        style={{ backgroundImage: `linear-gradient(to right, transparent, ${dynamicColor}80, transparent)` }}
      />

      {/* header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center">
            <Activity className="w-4 h-4 text-white/90" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-white/90 tracking-wide">Telemetry Correlation</h2>
            <p className="text-[10px] text-white/45 tracking-[0.25em] uppercase font-mono">Live Data</p>
          </div>
        </div>

        {deltaStats && (
          <div className="flex flex-col items-stretch gap-2 min-w-[260px] flex-1 max-w-md">
            <div className="flex items-center justify-between gap-3 border border-white/10 px-3.5 py-2 rounded-lg bg-white/[0.03] font-mono text-[11px]">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[9px] uppercase tracking-widest text-white/40">Calm</span>
                <span className="text-sky-400 tabular-nums">{deltaStats.calm}</span>
              </div>
              <span className="text-white/90 font-bold tabular-nums" title="Pace lost to stress">
                {deltaStats.diff}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[9px] uppercase tracking-widest text-white/40">Stressed</span>
                <span className="text-red-400 tabular-nums">{deltaStats.stressed}</span>
              </div>
            </div>

            {/* sector strip */}
            <div className="w-full flex items-stretch border border-white/10 rounded-lg bg-white/[0.03] overflow-hidden">
              <div className="flex-1 px-3 py-1.5 border-r border-white/10 flex flex-col items-center">
                <span className="text-[8px] uppercase tracking-widest text-white/40 font-mono mb-0.5">Sector 1</span>
                <span className="text-xs font-mono text-white/90 tabular-nums">{sectors.s1.toFixed(3)}</span>
              </div>
              <div
                className={`flex-1 px-3 py-1.5 border-r border-white/10 flex flex-col items-center ${sectors.s2Diff > 0 ? 'bg-red-500/[0.07]' : 'bg-emerald-500/[0.07]'}`}
              >
                <span
                  className={`text-[8px] uppercase tracking-widest font-mono mb-0.5 flex items-center gap-1 ${sectors.s2Diff > 0 ? 'text-red-400/70' : 'text-emerald-400/70'}`}
                >
                  Sector 2
                  <span className={`w-1 h-1 rounded-full animate-pulse-glow ${sectors.s2Diff > 0 ? 'bg-red-500' : 'bg-emerald-400'}`} />
                </span>
                <span className={`text-xs font-mono tabular-nums ${sectors.s2Diff > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {sectors.s2.toFixed(3)}
                  <span className="text-[9px] opacity-75 ml-1">
                    ({sectors.s2Diff > 0 ? '+' : ''}
                    {sectors.s2Diff.toFixed(3)})
                  </span>
                </span>
              </div>
              <div className="flex-1 px-3 py-1.5 flex flex-col items-center">
                <span className="text-[8px] uppercase tracking-widest text-white/40 font-mono mb-0.5">Sector 3</span>
                <span className="text-xs font-mono text-white/90 tabular-nums">{sectors.s3.toFixed(3)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* legend */}
      <div className="flex items-center gap-6 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-gradient-to-b from-white/25 to-white/5 border border-white/10" />
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">Lap Time</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-[2px] rounded-full transition-colors duration-500" style={{ backgroundColor: dynamicColor }} />
          <span className="text-[10px] text-white/50 font-mono uppercase tracking-widest">Stress Level</span>
        </div>
      </div>

      {/* chart */}
      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 12, left: 0, bottom: 16 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.05)" vertical={false} />

            <XAxis
              dataKey="lap"
              stroke="transparent"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              tickMargin={8}
              tickLine={false}
            />

            <YAxis
              yAxisId="left"
              domain={['dataMin', 'dataMax']}
              stroke="transparent"
              tickFormatter={(v: number) => formatTime(v)}
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickMargin={8}
              axisLine={false}
              tickLine={false}
              width={52}
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 10]}
              stroke="transparent"
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickMargin={8}
              axisLine={false}
              tickLine={false}
              width={28}
            />

            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />

            <Bar
              yAxisId="left"
              dataKey="lap_time"
              name="Lap Time"
              fill="url(#barGradient)"
              radius={[3, 3, 0, 0]}
              maxBarSize={28}
            />

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="stress_score"
              name="Stress"
              stroke={dynamicColor}
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#000', strokeWidth: 2, stroke: dynamicColor }}
              activeDot={{ r: 5, fill: '#fff', strokeWidth: 0 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TelemetryChart;
