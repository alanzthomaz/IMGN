import React from "react";
import { MemoryEntry, MemoryTier } from "../types";
import {
  Brain,
  ShieldCheck,
  Zap,
  Flame,
  ArrowUpRight,
  Trash2,
  TrendingUp,
  Clock,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

interface ImmuneMemoryInspectorProps {
  memoryEntries: MemoryEntry[];
  onUpdateTier: (entryId: string, newTier: MemoryTier) => void;
  onDeleteEntry: (entryId: string) => void;
  windowCount: number;
}

export const ImmuneMemoryInspector: React.FC<ImmuneMemoryInspectorProps> = ({
  memoryEntries,
  onUpdateTier,
  onDeleteEntry,
  windowCount,
}) => {
  const naivePool = memoryEntries.filter((m) => m.tier === "naive");
  const effectorMemory = memoryEntries.filter((m) => m.tier === "effector");
  const longTermMemory = memoryEntries.filter((m) => m.tier === "long_term");

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                Biological Affinity Maturation System
              </span>
              <span className="text-xs text-slate-400">
                Total Signatures Stored: <strong className="text-slate-200">{memoryEntries.length}</strong>
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 mt-1">3-Tier Immune Memory Inspector</h2>
            <p className="text-xs text-slate-400 mt-0.5 max-w-3xl">
              Unlike flat replay buffers that store static raw samples, IMGN organizes threat knowledge into a 3-tier hierarchy (Naive → Effector → Long-Term) that dynamically refines key vectors upon re-exposure (somatic hypermutation).
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono">
            <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-rose-400 font-bold block">{naivePool.length}</span>
              <span className="text-[10px] text-slate-400 font-sans">Naive Pool</span>
            </div>
            <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-amber-400 font-bold block">{effectorMemory.length}</span>
              <span className="text-[10px] text-slate-400 font-sans">Effector Mem</span>
            </div>
            <div className="bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 text-center">
              <span className="text-cyan-400 font-bold block">{longTermMemory.length}</span>
              <span className="text-[10px] text-slate-400 font-sans">Long-Term Mem</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Tier Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tier 1: Naive Pool */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <Flame className="w-4 h-4 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200">Naive Pool</h3>
                <p className="text-[10px] text-slate-400">Newly encountered non-self antigens (Fast Decay)</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
              {naivePool.length} entries
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {naivePool.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No active entries in Naive Pool.
              </div>
            ) : (
              naivePool.map((entry) => (
                <MemoryCard
                  key={entry.id}
                  entry={entry}
                  windowCount={windowCount}
                  onPromote={() => onUpdateTier(entry.id, "effector")}
                  onDelete={() => onDeleteEntry(entry.id)}
                  promoteLabel="Promote → Effector"
                />
              ))
            )}
          </div>
        </div>

        {/* Tier 2: Effector Memory */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200">Effector Memory</h3>
                <p className="text-[10px] text-slate-400">Active immune response (Medium Decay)</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              {effectorMemory.length} entries
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {effectorMemory.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No active entries in Effector Memory.
              </div>
            ) : (
              effectorMemory.map((entry) => (
                <MemoryCard
                  key={entry.id}
                  entry={entry}
                  windowCount={windowCount}
                  onPromote={() => onUpdateTier(entry.id, "long_term")}
                  onDelete={() => onDeleteEntry(entry.id)}
                  promoteLabel="Consolidate → Long-Term"
                />
              ))
            )}
          </div>
        </div>

        {/* Tier 3: Long-Term Memory */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200">Long-Term Memory</h3>
                <p className="text-[10px] text-slate-400">Consolidated immunological memory cells (Slow Decay)</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              {longTermMemory.length} entries
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {longTermMemory.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No active entries in Long-Term Memory.
              </div>
            ) : (
              longTermMemory.map((entry) => (
                <MemoryCard
                  key={entry.id}
                  entry={entry}
                  windowCount={windowCount}
                  onDelete={() => onDeleteEntry(entry.id)}
                  isTopTier
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface MemoryCardProps {
  entry: MemoryEntry;
  windowCount: number;
  onPromote?: () => void;
  onDelete: () => void;
  promoteLabel?: string;
  isTopTier?: boolean;
}

const MemoryCard: React.FC<MemoryCardProps> = ({
  entry,
  windowCount,
  onPromote,
  onDelete,
  promoteLabel,
  isTopTier,
}) => {
  return (
    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-2.5 group">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-100">{entry.label}</span>
          <span className="text-[10px] font-mono text-slate-400">({entry.id})</span>
        </div>
        <button
          onClick={onDelete}
          title="Delete / Evict Entry"
          className="text-slate-500 hover:text-rose-400 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
        <div className="bg-slate-900 p-2 rounded border border-slate-800">
          <span className="text-slate-400 text-[9px] font-sans block">Exposures</span>
          <span className="font-bold text-emerald-400">{entry.exposureCount} times</span>
        </div>
        <div className="bg-slate-900 p-2 rounded border border-slate-800">
          <span className="text-slate-400 text-[9px] font-sans block">Affinity Score</span>
          <span className="font-bold text-amber-300">
            {(entry.affinityScore * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Decay Meter Health Bar */}
      <div>
        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
          <span>Decay Health:</span>
          <span className="font-mono font-bold text-slate-200">{entry.decayMeter}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              entry.decayMeter > 60
                ? "bg-emerald-500"
                : entry.decayMeter > 30
                ? "bg-amber-500"
                : "bg-rose-500"
            }`}
            style={{ width: `${entry.decayMeter}%` }}
          />
        </div>
      </div>

      {/* Maturation Drift Trace */}
      {entry.maturationHistory.length > 0 && (
        <div className="text-[10px] text-slate-400 flex items-center justify-between font-mono bg-slate-900/60 px-2 py-1 rounded border border-slate-800">
          <span className="flex items-center space-x-1">
            <TrendingUp className="w-3 h-3 text-cyan-400" />
            <span>Key Maturation Drift:</span>
          </span>
          <span className="text-cyan-300 font-bold">
            {entry.maturationHistory[entry.maturationHistory.length - 1].driftDistance.toFixed(4)}
          </span>
        </div>
      )}

      {/* Promotion Action Control */}
      {!isTopTier && onPromote && (
        <button
          onClick={onPromote}
          className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-emerald-300 font-semibold text-xs rounded-lg border border-slate-700 transition-all flex items-center justify-center space-x-1"
        >
          <span>{promoteLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
