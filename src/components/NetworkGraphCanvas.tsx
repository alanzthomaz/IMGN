import React, { useState } from "react";
import { GraphNode, GraphEdge, NetFlow } from "../types";
import { Network, Server, HardDrive, Laptop, Globe, AlertTriangle, ShieldCheck, Info } from "lucide-react";

interface NetworkGraphCanvasProps {
  nodes: GraphNode[];
  flows: NetFlow[];
  onSelectFlowForAnalysis: (flow: NetFlow) => void;
}

export const NetworkGraphCanvas: React.FC<NetworkGraphCanvasProps> = ({
  nodes,
  flows,
  onSelectFlowForAnalysis,
}) => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedFlow, setSelectedFlow] = useState<NetFlow | null>(null);

  // Layout positions for SVG graph rendering
  const layoutPositions: Record<string, { x: number; y: number }> = {
    "node-gw": { x: 380, y: 180 },
    "node-srv1": { x: 220, y: 100 },
    "node-srv2": { x: 540, y: 100 },
    "node-ws1": { x: 140, y: 300 },
    "node-ws2": { x: 300, y: 320 },
    "node-ws3": { x: 460, y: 320 },
    "node-ext1": { x: 620, y: 300 },
    "node-ext2": { x: 680, y: 180 },
    "node-atk1": { x: 80, y: 180 },
    "node-atk2": { x: 80, y: 80 },
  };

  // Map active flows to graph edges
  const activeEdges = flows.slice(-20).map((flow, index) => {
    // Attempt host matching or fall back to default nodes
    let sourcePos = layoutPositions["node-ws1"];
    let targetPos = layoutPositions["node-gw"];

    if (flow.srcIp.includes("45.33") || flow.srcIp.includes("185.220")) {
      sourcePos = flow.srcIp.includes("45.33")
        ? layoutPositions["node-atk1"]
        : layoutPositions["node-atk2"];
    } else if (flow.srcIp.endsWith(".10")) sourcePos = layoutPositions["node-srv1"];
    else if (flow.srcIp.endsWith(".11")) sourcePos = layoutPositions["node-srv2"];
    else if (flow.srcIp.endsWith(".101")) sourcePos = layoutPositions["node-ws1"];
    else if (flow.srcIp.endsWith(".102")) sourcePos = layoutPositions["node-ws2"];
    else if (flow.srcIp.endsWith(".103")) sourcePos = layoutPositions["node-ws3"];

    if (flow.dstIp.endsWith(".1")) targetPos = layoutPositions["node-gw"];
    else if (flow.dstIp.endsWith(".10")) targetPos = layoutPositions["node-srv1"];
    else if (flow.dstIp.endsWith(".11")) targetPos = layoutPositions["node-srv2"];
    else if (flow.dstIp.includes("203.0") || flow.dstIp.includes("198.51")) targetPos = layoutPositions["node-ext1"];

    return {
      flow,
      sourcePos: sourcePos || { x: 200, y: 200 },
      targetPos: targetPos || { x: 400, y: 200 },
    };
  });

  const getNodeIcon = (role: GraphNode["role"]) => {
    switch (role) {
      case "gateway":
      case "router":
        return <Network className="w-5 h-5 text-cyan-400" />;
      case "server":
        return <Server className="w-5 h-5 text-indigo-400" />;
      case "workstation":
        return <Laptop className="w-5 h-5 text-emerald-400" />;
      case "external":
        return <Globe className="w-5 h-5 text-amber-400" />;
      case "attacker":
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      default:
        return <HardDrive className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Dynamic Topology Graph Canvas */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <Network className="w-4 h-4 text-emerald-400" />
              <span>E-GraphSAGE Topology & Flow Graph</span>
            </h3>
            <p className="text-xs text-slate-400">
              Captures k-hop neighborhood aggregation, hub centralities, and fan-out scan patterns.
            </p>
          </div>
          <div className="flex items-center space-x-2 text-[10px]">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-400">Benign Self</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-slate-400">Memory Match</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-slate-400">Novel Threat</span>
            </span>
          </div>
        </div>

        {/* SVG Graph View */}
        <div className="w-full h-[440px] bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center">
          <svg className="w-full h-full">
            {/* Grid Pattern Background */}
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Edge Lines for Active Flows */}
            {activeEdges.map(({ flow, sourcePos, targetPos }, idx) => {
              const isNonSelf = flow.isNonSelfCandidate;
              const isMatched = !!flow.memoryMatch;

              let strokeColor = "#10b981"; // Emerald for benign
              if (isNonSelf) {
                strokeColor = isMatched ? "#f59e0b" : "#f43f5e"; // Amber for memory match, Rose for novel
              }

              const isSelected = selectedFlow?.id === flow.id;

              return (
                <g key={`edge-${flow.id}-${idx}`}>
                  <line
                    x1={sourcePos.x}
                    y1={sourcePos.y}
                    x2={targetPos.x}
                    y2={targetPos.y}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 3.5 : isNonSelf ? 2.2 : 1.2}
                    strokeOpacity={isSelected ? 1.0 : isNonSelf ? 0.85 : 0.4}
                    strokeDasharray={flow.protocol === "UDP" ? "4 4" : "none"}
                    onClick={() => {
                      setSelectedFlow(flow);
                      onSelectFlowForAnalysis(flow);
                    }}
                    className="cursor-pointer hover:stroke-cyan-300 transition-all"
                  />
                  {/* Flow Packet Pulses */}
                  {isNonSelf && (
                    <circle r="3.5" fill={strokeColor}>
                      <animateMotion
                        path={`M ${sourcePos.x} ${sourcePos.y} L ${targetPos.x} ${targetPos.y}`}
                        dur={`${Math.max(0.8, 3 - flow.packets * 0.1)}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Network Host Nodes */}
            {nodes.map((node) => {
              const pos = layoutPositions[node.id] || { x: 300, y: 200 };
              const isSelected = selectedNode?.id === node.id;
              const isAttacker = node.role === "attacker";
              const isHighAnomaly = node.anomalyLevel > 0.5;

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => setSelectedNode(node)}
                  className="cursor-pointer group"
                >
                  {/* Node Outer Glow Halo */}
                  <circle
                    r={isSelected ? 26 : 22}
                    fill={
                      isAttacker
                        ? "rgba(244, 63, 94, 0.15)"
                        : isHighAnomaly
                        ? "rgba(245, 158, 11, 0.15)"
                        : "rgba(16, 185, 129, 0.1)"
                    }
                    stroke={
                      isAttacker
                        ? "#f43f5e"
                        : isHighAnomaly
                        ? "#f59e0b"
                        : "#10b981"
                    }
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    className="transition-all group-hover:scale-110"
                  />

                  {/* Node Center Circle */}
                  <circle
                    r={14}
                    fill="#0f172a"
                    stroke={isAttacker ? "#f43f5e" : "#334155"}
                    strokeWidth="1.5"
                  />

                  {/* Icon Placeholder Overlay */}
                  <foreignObject x="-10" y="-10" width="20" height="20">
                    <div className="w-full h-full flex items-center justify-center">
                      {getNodeIcon(node.role)}
                    </div>
                  </foreignObject>

                  {/* Node IP Text Label */}
                  <text
                    y="32"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {node.ip}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Topology & Node Detail Inspector Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2 mb-3">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>GNN Node & Flow Inspector</span>
          </h3>

          {selectedNode ? (
            <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getNodeIcon(selectedNode.role)}
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{selectedNode.ip}</h4>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">
                      Role: {selectedNode.role}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    selectedNode.anomalyLevel > 0.5
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {(selectedNode.anomalyLevel * 100).toFixed(0)}% Threat
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Node Degree (k-hop)</span>
                  <p className="font-mono font-bold text-slate-200 text-sm">{selectedNode.degree}</p>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Fan-in / Fan-out</span>
                  <p className="font-mono font-bold text-slate-200 text-sm">
                    {selectedNode.inDegree} / {selectedNode.outDegree}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-400 bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  E-GraphSAGE Embedding Impact
                </span>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Node topological context is aggregated into edge representations `z_uv`. High fan-out edges from this node trigger non-self candidate reconstruction errors.
                </p>
              </div>
            </div>
          ) : selectedFlow ? (
            <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Flow #{selectedFlow.id}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {selectedFlow.srcIp} → {selectedFlow.dstIp}
                  </p>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    selectedFlow.isNonSelfCandidate
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {selectedFlow.isNonSelfCandidate ? "Non-Self Anomaly" : "Self Traffic"}
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Autoencoder Error:</span>
                  <span className="text-rose-400 font-bold">
                    {selectedFlow.reconstructionError.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Packets / Bytes:</span>
                  <span className="text-slate-200">
                    {selectedFlow.packets} pkts ({selectedFlow.srcBytes} B)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Ground Truth:</span>
                  <span className="text-amber-300 font-bold">{selectedFlow.groundTruthLabel}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Memory Match:</span>
                  <span className="text-cyan-300">
                    {selectedFlow.memoryMatch
                      ? `${selectedFlow.memoryMatch.label} (${(selectedFlow.memoryMatch.similarity * 100).toFixed(0)}%)`
                      : "None (Novel Threat)"}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onSelectFlowForAnalysis(selectedFlow)}
                className="w-full py-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-bold text-xs rounded-lg transition-all shadow-md flex items-center justify-center space-x-1.5"
              >
                <span>Analyze with AI Threat Assistant</span>
              </button>
            </div>
          ) : (
            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-800 text-center space-y-2">
              <Network className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">
                Click on any host node or active flow edge in the graph canvas to inspect topological features and GNN embeddings.
              </p>
            </div>
          )}
        </div>

        {/* Legend / Key Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
          <div className="font-semibold text-slate-300">Graph Abstraction Key:</div>
          <p className="leading-snug">
            • Nodes: IP Hosts (Workstations, Servers, Gateways, Attacker IPs).
          </p>
          <p className="leading-snug">
            • Edges: NetFlows aggregated over dynamic 3-second sliding windows.
          </p>
        </div>
      </div>
    </div>
  );
};
