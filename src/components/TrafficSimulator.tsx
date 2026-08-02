import React from "react";
import { NetFlow, BenchmarkTask, AttackCategory } from "../types";
import { BENCHMARK_TASKS } from "../data/datasets";
import {
  Play,
  Pause,
  Zap,
  Shield,
  ShieldAlert,
  Flame,
  Brain,
  Layers,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Search,
} from "lucide-react";

interface TrafficSimulatorProps {
  currentTask: BenchmarkTask;
  onChangeTask: (taskId: number) => void;
  isSimulating: boolean;
  onToggleSimulate: () => void;
  flows: NetFlow[];
  windowCount: number;
  onInjectAttack: (type: AttackCategory) => void;
  onSelectFlowForAnalysis: (flow: NetFlow) => void;
}

export const TrafficSimulator: React.FC<TrafficSimulatorProps> = ({
  currentTask,
  onChangeTask,
  isSimulating,
  onToggleSimulate,
  flows,
  windowCount,
  onInjectAttack,
  onSelectFlowForAnalysis,
}) => {
  const benignCount = flows.filter((f) => f.groundTruthLabel === "Benign").length;
  const nonSelfCount = flows.filter((f) => f.isNonSelfCandidate).length;
  const matchedMemoryCount = flows.filter((f) => f.memoryMatch).length;
  const novelCount = nonSelfCount - matchedMemoryCount;

  return (
    <div className="space-y-6">
      {/* Task & Stream Control Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Task-Incremental CL Stream
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Dataset: {currentTask.datasetName}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 mt-1">{currentTask.taskName}</h2>
            <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">{currentTask.description}</p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onToggleSimulate}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 shadow-md ${
                isSimulating
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30"
                  : "bg-emerald-600 text-slate-950 hover:bg-emerald-500 font-bold"
              }`}
            >
              {isSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isSimulating ? "Pause Feed" : "Start Live Feed"}</span>
            </button>

            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 space-x-1">
              {BENCHMARK_TASKS.map((task) => (
                <button
                  key={task.taskId}
                  onClick={() => onChangeTask(task.taskId)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-all ${
                    currentTask.taskId === task.taskId
                      ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Task {task.taskId}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stat Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800">
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Streamed Flows</span>
              <Layers className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <p className="text-xl font-mono font-bold text-slate-100 mt-1">{flows.length}</p>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-emerald-400">
              <span>Benign "Self" Traffic</span>
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-xl font-mono font-bold text-emerald-400 mt-1">{benignCount}</p>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-amber-400">
              <span>Immune Memory Recall</span>
              <Brain className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-xl font-mono font-bold text-amber-300 mt-1">{matchedMemoryCount}</p>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-rose-400">
              <span>Novel Non-Self Threats</span>
              <Flame className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            </div>
            <p className="text-xl font-mono font-bold text-rose-400 mt-1">{novelCount}</p>
          </div>
        </div>
      </div>

      {/* Interactive Threat Injection Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Interactive Threat Injector</span>
            </h3>
            <p className="text-xs text-slate-400">
              Inject specific attack payloads to test memory retrieval, affinity maturation, and tier promotion.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            onClick={() => onInjectAttack("DoS-Slowloris")}
            className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg text-left transition-all group"
          >
            <div className="text-xs font-semibold text-rose-300 group-hover:text-rose-200">
              HTTP Slowloris
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Low-rate DoS session</div>
          </button>

          <button
            onClick={() => onInjectAttack("PortScan-SYN")}
            className="p-2.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg text-left transition-all group"
          >
            <div className="text-xs font-semibold text-purple-300 group-hover:text-purple-200">
              SYN PortScan
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Fan-out topology scan</div>
          </button>

          <button
            onClick={() => onInjectAttack("Botnet-Mirai")}
            className="p-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg text-left transition-all group"
          >
            <div className="text-xs font-semibold text-amber-300 group-hover:text-amber-200">
              Mirai Botnet
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">IoT Telnet brute force</div>
          </button>

          <button
            onClick={() => onInjectAttack("Data-Exfiltration")}
            className="p-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-left transition-all group"
          >
            <div className="text-xs font-semibold text-cyan-300 group-hover:text-cyan-200">
              DNS Exfiltration
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Large byte transfer</div>
          </button>

          <button
            onClick={() => onInjectAttack("Novel-Unknown")}
            className="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-left transition-all group"
          >
            <div className="text-xs font-semibold text-emerald-300 group-hover:text-emerald-200">
              Zero-Day Novel Threat
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Unseen non-self signature</div>
          </button>
        </div>
      </div>

      {/* Live NetFlow Stream Feed Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Live NetFlow Stream Feed (Window #{windowCount})</span>
          </h3>
          <span className="text-xs text-slate-400">Click any row for AI Analysis</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Flow ID</th>
                <th className="px-4 py-3">Src IP → Dst IP</th>
                <th className="px-4 py-3">Proto / DstPort</th>
                <th className="px-4 py-3">Packets / Bytes</th>
                <th className="px-4 py-3">AE Rec Error</th>
                <th className="px-4 py-3">Immune Recall Match</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {flows.slice(-15).reverse().map((flow) => {
                const isNonSelf = flow.isNonSelfCandidate;
                return (
                  <tr
                    key={flow.id}
                    onClick={() => onSelectFlowForAnalysis(flow)}
                    className="hover:bg-slate-800/60 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-300">{flow.id}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {flow.srcIp} <span className="text-slate-500">→</span> {flow.dstIp}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      <span className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] font-sans">
                        {flow.protocol}
                      </span>{" "}
                      :{flow.dstPort}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {flow.packets} pkts ({flow.srcBytes + flow.dstBytes} B)
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          isNonSelf ? "text-rose-400 font-bold" : "text-emerald-400"
                        }`}
                      >
                        {flow.reconstructionError.toFixed(4)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {flow.memoryMatch ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          <span>{flow.memoryMatch.label}</span>
                          <span className="text-amber-400 font-bold">
                            ({(flow.memoryMatch.similarity * 100).toFixed(0)}%)
                          </span>
                        </span>
                      ) : isNonSelf ? (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 font-sans">
                          No Match (Novel)
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[10px] font-sans">N/A (Self)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-sans font-medium">
                      {flow.predictedLabel === "Benign" ? (
                        <span className="text-emerald-400">Benign</span>
                      ) : (
                        <span className="text-rose-400 font-bold">{flow.predictedLabel}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-sans">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectFlowForAnalysis(flow);
                        }}
                        className="inline-flex items-center space-x-1 px-2 py-1 rounded text-[10px] bg-slate-800 text-slate-300 hover:bg-cyan-600 hover:text-white transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>AI Analyze</span>
                      </button>
                    </td>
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
