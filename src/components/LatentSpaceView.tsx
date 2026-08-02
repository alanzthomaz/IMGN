import React, { useState } from "react";
import { NetFlow, MemoryEntry } from "../types";
import { Cpu, Eye, Zap, RefreshCw, BrainCircuit, Sparkles } from "lucide-react";

interface LatentSpaceViewProps {
  flows: NetFlow[];
  memoryEntries: MemoryEntry[];
  onSelectFlowForAnalysis: (flow: NetFlow) => void;
}

export const LatentSpaceView: React.FC<LatentSpaceViewProps> = ({
  flows,
  memoryEntries,
  onSelectFlowForAnalysis,
}) => {
  const [selectedPoint, setSelectedPoint] = useState<NetFlow | MemoryEntry | null>(null);

  // Convert 8D vector embedding to 2D coordinates for canvas layout
  const projectTo2D = (vector: number[]): { x: number; y: number } => {
    if (!vector || vector.length < 2) return { x: 250, y: 200 };
    // PCA-like linear combination projection
    const x = 250 + (vector[0] * 180 + vector[2] * 90 + vector[4] * 50);
    const y = 200 + (vector[1] * 160 + vector[3] * 80 + vector[5] * 40);
    return {
      x: Math.max(30, Math.min(470, x)),
      y: Math.max(30, Math.min(370, y)),
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 2D Embedding Projection Canvas */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>GNN Embedding Latent Space & Affinity Maturation</span>
            </h3>
            <p className="text-xs text-slate-400">
              2D projection of flow vectors `z_uv` showing self-manifold contour vs. affinity maturation trajectory vectors.
            </p>
          </div>
          <div className="flex items-center space-x-2 text-[10px]">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/40 border border-emerald-400" />
              <span className="text-slate-400">Benign Self Zone</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span className="text-slate-400">Long-Term Mem</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="text-slate-400">Effector Mem</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="text-slate-400">Naive Pool</span>
            </span>
          </div>
        </div>

        {/* Latent Canvas Container */}
        <div className="w-full h-[440px] bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center">
          <svg className="w-full h-full">
            {/* Grid Coordinates */}
            <defs>
              <pattern id="latent-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#latent-grid)" />

            {/* Benign "Self" Manifold Region Contour (Autoencoder Low Error Zone) */}
            <ellipse
              cx="250"
              cy="200"
              rx="130"
              ry="90"
              fill="rgba(16, 185, 129, 0.08)"
              stroke="rgba(16, 185, 129, 0.3)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text
              x="250"
              y="195"
              textAnchor="middle"
              fill="rgba(52, 211, 153, 0.4)"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              Normal Self Manifold (AE Rec Error ≤ τ)
            </text>

            {/* Render Flow Data Points */}
            {flows.slice(-30).map((flow) => {
              const pos = projectTo2D(flow.gnnEmbedding);
              const isNonSelf = flow.isNonSelfCandidate;

              return (
                <circle
                  key={flow.id}
                  cx={pos.x}
                  cy={pos.y}
                  r={isNonSelf ? 4.5 : 3.0}
                  fill={isNonSelf ? "#f43f5e" : "#10b981"}
                  fillOpacity={isNonSelf ? 0.9 : 0.4}
                  stroke={isNonSelf ? "#ffe4e6" : "none"}
                  strokeWidth="1"
                  onClick={() => {
                    setSelectedPoint(flow);
                    onSelectFlowForAnalysis(flow);
                  }}
                  className="cursor-pointer hover:r-6 transition-all"
                >
                  <title>
                    Flow {flow.id} ({flow.groundTruthLabel}) - AE Error: {flow.reconstructionError}
                  </title>
                </circle>
              );
            })}

            {/* Render Memory Keys & Maturation Trajectories */}
            {memoryEntries.map((entry) => {
              const pos = projectTo2D(entry.key);
              let tierColor = "#38bdf8"; // Cyan for long_term
              if (entry.tier === "effector") tierColor = "#fbbf24"; // Amber
              if (entry.tier === "naive") tierColor = "#f43f5e"; // Rose

              return (
                <g key={entry.id} onClick={() => setSelectedPoint(entry)} className="cursor-pointer">
                  {/* Outer Pulsing Halo */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={18}
                    fill="none"
                    stroke={tierColor}
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                    opacity="0.6"
                  >
                    <animate attributeName="r" values="14;22;14" dur="3s" repeatCount="indefinite" />
                  </circle>

                  {/* Centroid Diamond Shape */}
                  <polygon
                    points={`${pos.x},${pos.y - 8} ${pos.x + 8},${pos.y} ${pos.x},${pos.y + 8} ${
                      pos.x - 8
                    },${pos.y}`}
                    fill={tierColor}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />

                  {/* Label Text */}
                  <text
                    x={pos.x}
                    y={pos.y + 20}
                    textAnchor="middle"
                    fill={tierColor}
                    fontSize="10"
                    fontFamily="sans-serif"
                    fontWeight="bold"
                  >
                    {entry.label} ({entry.tier.toUpperCase()})
                  </text>

                  {/* Draw Maturation Vector Drift Trajectory */}
                  {entry.maturationHistory.length > 1 && (
                    <line
                      x1={pos.x - 15}
                      y1={pos.y - 15}
                      x2={pos.x}
                      y2={pos.y}
                      stroke={tierColor}
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Latent Point Details Inspector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2 mb-3">
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
            <span>Latent Space & Vector Inspection</span>
          </h3>

          {selectedPoint ? (
            "key" in selectedPoint ? (
              // Memory Entry Selected
              <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{selectedPoint.label}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Entry ID: {selectedPoint.id}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                      selectedPoint.tier === "long_term"
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                        : selectedPoint.tier === "effector"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {selectedPoint.tier.replace("_", " ")}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Exposures:</span>
                    <span className="text-emerald-400 font-bold">
                      {selectedPoint.exposureCount} times
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Confidence:</span>
                    <span className="text-slate-200">
                      {(selectedPoint.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Affinity Score:</span>
                    <span className="text-amber-300 font-bold">
                      {(selectedPoint.affinityScore * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Key Vector Projection (8D)
                  </span>
                  <div className="grid grid-cols-4 gap-1 font-mono text-[10px] text-center">
                    {selectedPoint.key.map((val, idx) => (
                      <div key={idx} className="bg-slate-900 p-1 rounded border border-slate-800 text-cyan-300">
                        {val.toFixed(2)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // Flow Selected
              <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Flow #{selectedPoint.id}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {selectedPoint.srcIp} → {selectedPoint.dstIp}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      selectedPoint.isNonSelfCandidate
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {selectedPoint.isNonSelfCandidate ? "Non-Self Anomaly" : "Benign Self"}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">AE Rec Error:</span>
                    <span className="text-rose-400 font-bold">
                      {selectedPoint.reconstructionError.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Predicted Category:</span>
                    <span className="text-amber-300 font-bold">
                      {selectedPoint.predictedLabel}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectFlowForAnalysis(selectedPoint as NetFlow)}
                  className="w-full py-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-bold text-xs rounded-lg transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze Vector with AI</span>
                </button>
              </div>
            )
          ) : (
            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-800 text-center space-y-2">
              <Cpu className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">
                Click any flow dot or memory diamond in the scatter canvas to inspect vector coordinates and affinity drift trajectories.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
          <div className="font-semibold text-slate-300">Somatic Hypermutation Analogy:</div>
          <p className="leading-snug">
            Upon re-exposure to similar threats, memory key vectors drift closer to new example centroids via: `key_new = key_old + η*(z_new - key_old)`.
          </p>
        </div>
      </div>
    </div>
  );
};
