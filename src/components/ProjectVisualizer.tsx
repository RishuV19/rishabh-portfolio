import { useState } from 'react';
import { Activity, Cpu, Globe, Mail, PhoneCall, ShieldCheck, TrendingUp } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

export function ProjectVisualizer({ project }: { project: ProjectItem }) {
  const [pulseNode, setPulseNode] = useState(0);

  if (project.visualType === 'globe') {
    const domains = ['Defense', 'Economy', 'Energy', 'Infra', 'Civic', 'Climate'];
    return (
      <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#121017] rounded-[30px] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3B562]">
            Multi-LLM Pipeline · Live Telemetry
          </span>
          <Globe className="w-4 h-4 text-[#F3B562] animate-spin" style={{ animationDuration: '14s' }} />
        </div>

        {/* Interactive 6-domain telemetry ring */}
        <div className="my-auto flex flex-col items-center py-3">
          <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-dashed border-[#F3B562]/40 animate-spin" style={{ animationDuration: '24s' }} />
            <div className="absolute inset-4 rounded-full border border-[#C47A52]/40" />
            <div className="w-16 h-16 rounded-full bg-[#F3B562]/15 border border-[#F3B562]/60 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[9px] text-[#F3B562]">ARIA</span>
              <span className="font-kanit text-xs font-bold text-white">CORE</span>
            </div>
            {domains.map((dom, i) => {
              const angle = (i / domains.length) * Math.PI * 2 - Math.PI / 2;
              const x = Math.cos(angle) * 74;
              const y = Math.sin(angle) * 74;
              const active = pulseNode === i;
              return (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setPulseNode(i)}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`absolute px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider border transition-all ${
                    active
                      ? 'bg-[#F3B562] text-[#120F0B] border-[#F3B562] scale-110'
                      : 'bg-[#1D1A24] text-[#F4ECE2]/80 border-white/20 hover:border-[#F3B562]'
                  }`}
                >
                  {dom}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-[#F4ECE2]/70 border-t border-white/10 pt-2.5">
          <span>Active Domain: {domains[pulseNode]}</span>
          <span className="text-[#6BBF7A]">Groq → NVIDIA → Gemini OK</span>
        </div>
      </div>
    );
  }

  if (project.visualType === 'orbital') {
    const shells = ['LEO-550km', 'SSO-780km', 'MEO-20200km'];
    return (
      <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#0E1612] rounded-[30px] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6BBF7A]">
            Conjunction Solver · {shells[pulseNode % 3]}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#6BBF7A]">
            <span className="w-2 h-2 rounded-full bg-[#6BBF7A] animate-pulse" />
            TRACKING
          </span>
        </div>

        <div className="my-auto flex items-center justify-center py-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            {[0, 1, 2].map((r) => (
              <div
                key={r}
                onClick={() => setPulseNode(r)}
                className="absolute rounded-full border transition-all cursor-pointer"
                style={{
                  width: 82 + r * 44,
                  height: 44 + r * 26,
                  transform: `rotate(${r * 38 - 22}deg)`,
                  borderColor: pulseNode % 3 === r ? '#6BBF7A' : 'rgba(244,236,226,0.2)',
                  boxShadow: pulseNode % 3 === r ? '0 0 18px rgba(107,191,122,0.35)' : 'none',
                }}
              />
            ))}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6EB5FF] to-[#1F3FB0] shadow-[0_0_25px_rgba(110,181,255,0.5)]" />
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#F4ECE2]/75 border-t border-white/10 pt-2.5">
          <span>Miss Distance: {(1.42 + (pulseNode % 3) * 0.85).toFixed(2)} km</span>
          <span className="text-[#6EB5FF]">Δv Burn Ready</span>
        </div>
      </div>
    );
  }

  if (project.visualType === 'drift') {
    const metrics = [
      { label: 'PSI Drift', val: '0.042', status: 'NOMINAL' },
      { label: 'KS Stat', val: '0.088', status: 'STABLE' },
      { label: 'Monte Carlo', val: '10k runs', status: 'VERIFIED' },
    ];
    return (
      <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#1A1118] rounded-[30px] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E882B4]">
            RuleGPT · JSON Logic Compiler
          </span>
          <Activity className="w-4 h-4 text-[#E882B4]" />
        </div>

        <div className="my-auto space-y-2.5 py-2">
          <div className="rounded-xl bg-black/40 border border-white/10 p-3 font-mono text-[10px] text-[#F4ECE2]/85 leading-relaxed">
            <span className="text-[#E882B4]">policy:</span> &quot;Flag loan tier if drift &gt; 0.15&quot;
            <br />
            <span className="text-[#F3B562]">jsonLogic:</span>{' '}
            {`{"if":[{">":[{"var":"psi"},0.15]},"AUDIT","PASS"]}`}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {metrics.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setPulseNode(idx)}
                className={`p-2 rounded-xl border text-left transition-colors ${
                  pulseNode === idx
                    ? 'bg-[#E882B4]/20 border-[#E882B4]'
                    : 'bg-white/5 border-white/10 hover:border-white/30'
                }`}
              >
                <div className="font-mono text-[9px] text-[#F4ECE2]/60">{m.label}</div>
                <div className="font-kanit text-sm font-bold text-white">{m.val}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#F4ECE2]/70 border-t border-white/10 pt-2.5">
          <span>Groq Llama 3.3 70B + LangGraph</span>
          <span className="text-[#E882B4]">{metrics[pulseNode % 3].status}</span>
        </div>
      </div>
    );
  }

  if (project.visualType === 'salary') {
    const bars = [42, 64, 78, 91, 68, 53];
    return (
      <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#101622] rounded-[30px] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6EB5FF]">
            ArcLight ML · 12,000+ Hiring Records
          </span>
          <TrendingUp className="w-4 h-4 text-[#6EB5FF]" />
        </div>

        <div className="my-auto flex items-end justify-between gap-2 h-32 px-2 pt-4">
          {bars.map((h, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPulseNode(i)}
              className="flex-1 flex flex-col items-center gap-1.5 group"
            >
              <div
                className="w-full rounded-t-lg transition-all duration-300"
                style={{
                  height: `${h}%`,
                  background:
                    pulseNode === i
                      ? 'linear-gradient(180deg, #6EB5FF 0%, #9D8CFF 100%)'
                      : 'rgba(110,181,255,0.28)',
                }}
              />
              <span className="font-mono text-[9px] text-[#F4ECE2]/60">T{i + 1}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#F4ECE2]/75 border-t border-white/10 pt-2.5">
          <span>FastAPI + scikit-learn</span>
          <span className="text-[#6EB5FF]">Proctoring &amp; Voice Mock Active</span>
        </div>
      </div>
    );
  }

  if (project.visualType === 'triage') {
    const steps = [
      { icon: Mail, label: 'Gmail Thread Ingest' },
      { icon: Cpu, label: 'Claude Sonnet Triage' },
      { icon: PhoneCall, label: 'Twilio Voice Alert' },
    ];
    return (
      <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#1B1510] rounded-[30px] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9B892]">
            Automated Escalation Pipeline
          </span>
          <ShieldCheck className="w-4 h-4 text-[#D9B892]" />
        </div>

        <div className="my-auto space-y-2.5 py-2">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const active = pulseNode % 3 === idx;
            return (
              <button
                key={s.label}
                type="button"
                onClick={() => setPulseNode(idx)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all ${
                  active
                    ? 'bg-[#D9B892]/20 border-[#D9B892] text-white'
                    : 'bg-white/5 border-white/10 text-[#F4ECE2]/70'
                }`}
              >
                <span className="flex items-center gap-2.5 font-mono text-[11px]">
                  <Icon className="w-3.5 h-3.5 text-[#D9B892]" />
                  {s.label}
                </span>
                <span className="font-mono text-[9px] uppercase text-[#F3B562]">
                  {active ? 'ACTIVE' : 'PASS'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#F4ECE2]/70 border-t border-white/10 pt-2.5">
          <span>PostgreSQL Rate Limiter</span>
          <span className="text-[#D9B892]">Zero Missed Deadlines</span>
        </div>
      </div>
    );
  }

  // Twin / default
  const zones = [
    { name: 'Energy Grid', val: '94.2%' },
    { name: 'Waste Route', val: '-28% Fuel' },
    { name: 'Air Quality', val: 'AQI 41' },
  ];
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#1D120F] rounded-[30px] border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4845F]">
          Urban Digital Twin Telemetry
        </span>
        <span className="font-mono text-[10px] text-[#6BBF7A]">LIVE</span>
      </div>

      <div className="my-auto grid grid-cols-1 gap-2 py-2">
        {zones.map((z, idx) => (
          <button
            key={z.name}
            type="button"
            onClick={() => setPulseNode(idx)}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all ${
              pulseNode % 3 === idx
                ? 'bg-[#F4845F]/20 border-[#F4845F]'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <span className="font-mono text-[11px] text-[#F4ECE2]">{z.name}</span>
            <span className="font-kanit text-sm font-bold text-[#F3B562]">{z.val}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#F4ECE2]/70 border-t border-white/10 pt-2.5">
        <span>Next.js + Three.js Twin</span>
        <span className="text-[#F4845F]">3 Subsystems Online</span>
      </div>
    </div>
  );
}
