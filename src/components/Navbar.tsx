import React from "react";
import {
  ShieldAlert,
  Activity,
  Network,
  Cpu,
  BrainCircuit,
  BarChart3,
  Bot,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export type ViewTab =
  | "simulator"
  | "topology"
  | "latent"
  | "memory"
  | "cl_metrics"
  | "baselines";

interface NavbarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  isSimulating: boolean;
  onToggleSimulate: () => void;
  onReset: () => void;
  onOpenAiAnalyst: () => void;
  currentTaskName: string;
  windowCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isSimulating,
  onToggleSimulate,
  onReset,
  onOpenAiAnalyst,
  currentTaskName,
  windowCount,
}) => {
  const tabs: { id: ViewTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "simulator", label: "Live Stream & Overview", icon: <Activity className="w-4 h-4" /> },
    { id: "topology", label: "Network Graph", icon: <Network className="w-4 h-4" /> },
    { id: "latent", label: "Latent Space & GNN", icon: <Cpu className="w-4 h-4" /> },
    { id: "memory", label: "3-Tier Immune Memory", icon: <BrainCircuit className="w-4 h-4" /> },
    { id: "cl_metrics", label: "Continual Learning", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "baselines", label: "Ablations & Baselines", icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 shadow-lg shadow-emerald-950/50 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <BrainCircuit className="w-5 h-5 text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-emerald-300 bg-clip-text text-transparent">
                  IMGN
                </h1>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Bio-IDS v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Immune Memory Graph Network • Continual Learning
              </p>
            </div>
          </div>

          {/* Task & Stream Indicator Badge */}
          <div className="hidden md:flex items-center space-x-3 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-400">Stream:</span>
              <span className="font-semibold text-slate-200">{currentTaskName}</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="text-slate-400">
              Window: <span className="font-mono text-emerald-300 font-bold">#{windowCount}</span>
            </div>
          </div>

          {/* Global Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onToggleSimulate}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 shadow-md ${
                isSimulating
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30"
                  : "bg-emerald-600 text-slate-950 hover:bg-emerald-500 font-semibold"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{isSimulating ? "Pause Traffic" : "Resume Stream"}</span>
            </button>

            <button
              onClick={onOpenAiAnalyst}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-teal-600 to-cyan-600 text-white hover:from-teal-500 hover:to-cyan-500 transition-all flex items-center space-x-1.5 shadow-md shadow-cyan-950/40"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
              <span className="hidden sm:inline">AI Threat Analyst</span>
              <span className="sm:hidden">AI</span>
            </button>

            <button
              onClick={onReset}
              title="Reset Simulation & Memory"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation View Tabs */}
        <nav className="flex space-x-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/60">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-slate-800 text-emerald-400 border border-slate-700 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="ml-1 px-1.5 py-0.2 text-[9px] bg-emerald-500/20 text-emerald-300 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
