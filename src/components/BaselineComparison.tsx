import React from "react";
import { AblationConfig, BaselineComparison } from "../types";
import { getBaselineComparisons } from "../utils/gnnEngine";
import { ShieldAlert, Sliders, CheckSquare, Square, Zap, HardDrive, Cpu } from "lucide-react";

interface BaselineComparisonProps {
  ablationConfig: AblationConfig;
  onUpdateAblation: (key: keyof AblationConfig, val: boolean) => void;
  currentTask: number;
}

export const BaselineComparisonView: React.FC<BaselineComparisonProps> = ({
  ablationConfig,
  onUpdateAblation,
  currentTask,
}) => {
  const baselines = getBaselineComparisons(currentTask);

  return (
    <div className="space-y-6">
      {/* Ablation Control Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Ablation Study Suite
              </span>
              <span className="text-xs text-slate-400">Milestone M7 Evaluation</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 mt-1">Component Ablation Control</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Toggle specific IMGN architectural components to quantify their individual contributions to detection accuracy and anti-forgetting.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Toggle GNN Topology */}
          <button
            onClick={() => onUpdateAblation("enableGNN", !ablationConfig.enableGNN)}
            className={`p-3 rounded-xl border text-left transition-all flex items-start space-x-3 ${
              ablationConfig.enableGNN
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-slate-950 border-slate-800 text-slate-500"
            }`}
          >
            {ablationConfig.enableGNN ? (
              <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="text-xs font-bold block">E-GraphSAGE Topology</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {ablationConfig.enableGNN ? "Topology-aware flow embeddings" : "Flat MLP (No graph context)"}
              </span>
            </div>
          </button>

          {/* Toggle 3-Tier Hierarchy */}
          <button
            onClick={() => onUpdateAblation("enableTiering", !ablationConfig.enableTiering)}
            className={`p-3 rounded-xl border text-left transition-all flex items-start space-x-3 ${
              ablationConfig.enableTiering
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                : "bg-slate-950 border-slate-800 text-slate-500"
            }`}
          >
            {ablationConfig.enableTiering ? (
              <CheckSquare className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="text-xs font-bold block">3-Tier Hierarchy</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {ablationConfig.enableTiering ? "Naive → Effector → Long-Term" : "Flat Memory Buffer"}
              </span>
            </div>
          </button>

          {/* Toggle Affinity Maturation */}
          <button
            onClick={() =>
              onUpdateAblation("enableAffinityMaturation", !ablationConfig.enableAffinityMaturation)
            }
            className={`p-3 rounded-xl border text-left transition-all flex items-start space-x-3 ${
              ablationConfig.enableAffinityMaturation
                ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                : "bg-slate-950 border-slate-800 text-slate-500"
            }`}
          >
            {ablationConfig.enableAffinityMaturation ? (
              <CheckSquare className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="text-xs font-bold block">Affinity Maturation</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {ablationConfig.enableAffinityMaturation
                  ? "Dynamic key refinement (Hypermutation)"
                  : "Static Frozen Keys"}
              </span>
            </div>
          </button>

          {/* Toggle Memory Decay */}
          <button
            onClick={() => onUpdateAblation("enableDecay", !ablationConfig.enableDecay)}
            className={`p-3 rounded-xl border text-left transition-all flex items-start space-x-3 ${
              ablationConfig.enableDecay
                ? "bg-purple-500/10 border-purple-500/30 text-purple-300"
                : "bg-slate-950 border-slate-800 text-slate-500"
            }`}
          >
            {ablationConfig.enableDecay ? (
              <CheckSquare className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="text-xs font-bold block">Memory Decay</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {ablationConfig.enableDecay ? "Evicts stale naive entries" : "Infinite memory retention"}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Comparative Baselines Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <span>Comparative Benchmarks (Literature Baselines)</span>
          </h3>
          <span className="text-xs text-slate-400">Tested on NF-UNSW-NB15 & AnoShift</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Architecture / Method</th>
                <th className="px-4 py-3">Current Task F1</th>
                <th className="px-4 py-3">Past Tasks F1</th>
                <th className="px-4 py-3">BWT (Forgetting)</th>
                <th className="px-4 py-3">Training Time / Window</th>
                <th className="px-4 py-3">Memory Footprint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono">
              {baselines.map((b) => {
                const isProposed = b.type === "proposed";
                return (
                  <tr
                    key={b.name}
                    className={
                      isProposed
                        ? "bg-emerald-950/20 font-bold border-l-4 border-l-emerald-500"
                        : "hover:bg-slate-800/50"
                    }
                  >
                    <td className="px-4 py-3 font-sans">
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-200">{b.name}</span>
                        {isProposed && (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            PROPOSED
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-normal block mt-0.5">
                        {b.description}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-emerald-400 font-bold">
                      {(b.f1CurrentTask * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-slate-300 font-bold">
                      {(b.f1PreviousTasks * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 font-bold">
                      <span
                        className={
                          b.bwtForgetting >= 0 ? "text-cyan-300" : "text-rose-400"
                        }
                      >
                        {b.bwtForgetting >= 0
                          ? `+${b.bwtForgetting.toFixed(3)}`
                          : b.bwtForgetting.toFixed(3)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{b.trainTimePerWindowMs} ms</td>
                    <td className="px-4 py-3 text-slate-300">{b.memorySize}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
