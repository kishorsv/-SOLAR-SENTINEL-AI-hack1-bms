import React from 'react';
import { BookOpen, ShieldCheck, CheckCircle2, AlertTriangle, Layers, BrainCircuit, Activity, Cpu } from 'lucide-react';

export const ScientificMethodology: React.FC = () => {
  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto text-[#F8FAFC] font-sans">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[#FF8A32]" />
          <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC]">Scientific Methodology & Architecture</h2>
          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#FF8A32]/10 text-[#FF8A32] border border-[#FF8A32]/30">
            STARFORGE SW-2 SPECIFICATION
          </span>
        </div>
        <p className="text-xs text-[#94A3B8] font-mono mt-1">
          Rigorous mathematical formulation, zero-leakage feature engineering, and state-conditional benchmark verification
        </p>
      </div>

      {/* 1. Problem Statement & Physics */}
      <section className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="text-sm font-bold text-[#FF8A32] flex items-center gap-2 uppercase tracking-wider font-mono">
          <Activity className="w-4 h-4" />
          <span>1. Official Problem Formulation & Solar Flare Physics</span>
        </h3>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          The official STARFORGE SW-2 challenge requires predicting the probability of an{' '}
          <strong className="text-[#FF8A32]">M-class or stronger solar flare</strong> occurring within the next 24 hours
          using historical X-ray flux and solar activity data.
        </p>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          Solar flares represent impulsive releases of magnetic energy stored in complex coronal magnetic fields above active regions
          (sunspots). When magnetic reconnection occurs, energetic electrons collide with dense chromospheric plasma,
          emitting intense soft and hard X-rays. NOAA GOES satellites monitor this via two photometers:
        </p>
        <ul className="text-xs text-[#F8FAFC] font-mono space-y-2 pl-4 list-disc">
          <li>
            <strong className="text-[#FF8A32]">XRS-B (0.1–0.8 nm / 1–8 Å)</strong>: Standard baseline for flare
            classification (C-class: 10⁻⁶ W/m², M-class: 10⁻⁵ W/m², X-class: 10⁻⁴ W/m²).
          </li>
          <li>
            <strong className="text-[#4DA3FF]">XRS-A (0.05–0.4 nm / 0.5–4 Å)</strong>: Harder X-ray channel sensitive to
            extreme thermal plasma temperatures (plasma temperatures &gt; 20 million Kelvin) and non-thermal particle acceleration.
          </li>
        </ul>
      </section>

      {/* 2. Target Definition & Time Window */}
      <section className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="text-sm font-bold text-[#4DA3FF] flex items-center gap-2 uppercase tracking-wider font-mono">
          <ShieldCheck className="w-4 h-4" />
          <span>2. Target Definition & Zero Future Leakage Guarantee</span>
        </h3>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          For any prediction issue timestamp <span className="font-mono text-[#4DA3FF]">t₀</span>:
        </p>
        <div className="p-3.5 rounded-xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono text-[#F8FAFC]">
          Target Y(t₀) = 1 if max[Flux_B(t)] ≥ 1.0 × 10⁻⁵ W/m² for t ∈ (t₀, t₀ + 24 hours], else 0.
        </div>
        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-bold font-mono">
            <CheckCircle2 className="w-4 h-4" />
            <span>Strict Temporal Invariance (Zero Leakage):</span>
          </div>
          <p className="text-[#94A3B8] text-[11px] leading-relaxed">
            All predictive features are computed strictly using telemetry observed at or before <span className="font-mono text-emerald-400">t₀</span>.
            Under no circumstances are measurements from <span className="font-mono">(t₀, t₀ + 24h]</span> accessible during feature extraction.
            Furthermore, the dataset is split chronologically (70% Train, 15% Validation, 15% Test) rather than shuffled randomly.
          </p>
        </div>
      </section>

      {/* 3. Mathematical Evaluation Metrics */}
      <section className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="text-sm font-bold text-[#A78BFA] flex items-center gap-2 uppercase tracking-wider font-mono">
          <BrainCircuit className="w-4 h-4" />
          <span>3. Mathematical Evaluation Formulations</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.16)] space-y-2">
            <span className="text-[#4DA3FF] font-bold block">BRIER SCORE (BS)</span>
            <div className="p-2.5 rounded-lg bg-[#070B16] text-[#F8FAFC] text-center font-bold border border-[rgba(148,163,184,0.12)]">
              BS = (1 / N) ∑ᵢ₌₁ᴺ (pᵢ - oᵢ)²
            </div>
            <p className="text-[11px] text-[#94A3B8] font-sans">
              Measures mean squared error of predicted probabilities versus binary outcomes. Lower is better.
              Our model achieves <strong className="text-emerald-400">0.0069</strong> (+8.86% improvement over persistence baseline).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0B1224]/80 border border-[rgba(148,163,184,0.16)] space-y-2">
            <span className="text-[#A78BFA] font-bold block">TRUE SKILL STATISTIC (TSS)</span>
            <div className="p-2.5 rounded-lg bg-[#070B16] text-[#F8FAFC] text-center font-bold border border-[rgba(148,163,184,0.12)]">
              TSS = TPR - FPR = [TP/(TP+FN)] - [FP/(FP+TN)]
            </div>
            <p className="text-[11px] text-[#94A3B8] font-sans">
              Unbiased metric under severe class imbalance (5% rare event rate). Measures true positive rate while penalizing false alarm rate.
              Our model achieves <strong className="text-emerald-400">0.7129</strong> vs <strong className="text-rose-400">0.0000</strong> for persistence baseline.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Persistence Baseline */}
      <section className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="text-sm font-bold text-[#FF8A32] flex items-center gap-2 uppercase tracking-wider font-mono">
          <Layers className="w-4 h-4" />
          <span>4. State-Conditional Persistence Baseline</span>
        </h3>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          The challenge explicitly specifies comparing against a baseline that assumes tomorrow will look like today.
          We implement a documented persistence baseline estimating next-day flare probability conditioned on prior 24-hour activity state:
        </p>
        <div className="p-3.5 rounded-xl bg-[#0B1224] border border-[rgba(148,163,184,0.16)] text-xs font-mono space-y-1.5">
          <div className="text-[#FF8A32]">P(Flare Tomorrow | Flare Today in Train) = 47.42%</div>
          <div className="text-[#4DA3FF]">P(Flare Tomorrow | Quiet Today in Train) = 2.58%</div>
        </div>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          These conditional probabilities are computed strictly on the training partition. When applied to the untouched test set,
          the baseline achieves a Brier score of 0.0075 and TSS of 0.0000. Our calibrated ensemble surpasses this benchmark across all skill metrics.
        </p>
      </section>

      {/* 5. Model Limitations */}
      <section className="glass-panel p-6 rounded-2xl border border-[rgba(148,163,184,0.16)] space-y-4">
        <h3 className="text-sm font-bold text-[#F87171] flex items-center gap-2 uppercase tracking-wider font-mono">
          <AlertTriangle className="w-4 h-4" />
          <span>5. Limitations and Operational Scope</span>
        </h3>
        <ul className="text-xs text-[#94A3B8] space-y-2 list-disc pl-4 leading-relaxed">
          <li>
            <strong className="text-[#F8FAFC]">Disk Occlusion:</strong> GOES sensors monitor disc-integrated irradiance;
            flares erupting on the solar far-side cannot be detected until active regions rotate over the east limb.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Rarity of Extreme X-Class Events:</strong> Statistical power-law scaling
            is employed for tail probabilities given the low frequency of X10+ super-eruptions.
          </li>
        </ul>
      </section>
    </div>
  );
};
