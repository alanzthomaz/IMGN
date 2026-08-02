/**
 * IMGN: Immune Memory Graph Network Types
 */

export type AttackCategory =
  | "Benign"
  | "DoS-Slowloris"
  | "DoS-UDPFlood"
  | "PortScan-SYN"
  | "PortScan-FIN"
  | "Botnet-Mirai"
  | "Data-Exfiltration"
  | "Lateral-Movement"
  | "Ransomware-C2"
  | "Novel-Unknown";

export interface NetFlow {
  id: string;
  timestamp: number;
  windowId: number;
  srcIp: string;
  dstIp: string;
  srcPort: number;
  dstPort: number;
  protocol: "TCP" | "UDP" | "ICMP";
  duration: number; // in seconds
  srcBytes: number;
  dstBytes: number;
  packets: number;
  flags: string[];
  groundTruthLabel: AttackCategory;
  
  // GNN & Autoencoder Outputs
  gnnEmbedding: number[]; // e.g. 8D or 128D projection
  reconstructionError: number;
  isNonSelfCandidate: boolean;
  
  // Memory Lookup Output
  memoryMatch?: {
    entryId: string;
    label: AttackCategory;
    similarity: number;
    tier: MemoryTier;
  };
  
  // Final Classification
  predictedLabel: AttackCategory;
  confidence: number;
  nodeDegree?: number;
  clusterDensity?: number;
}

export type MemoryTier = "naive" | "effector" | "long_term";

export interface MemoryEntry {
  id: string;
  key: number[]; // Vector embedding representation
  label: AttackCategory;
  confidence: number;
  exposureCount: number;
  createdAtWindow: number;
  lastSeenWindow: number;
  tier: MemoryTier;
  affinityScore: number; // Similarity to current active threats
  decayMeter: number; // 0 to 100% health
  maturationHistory: {
    window: number;
    driftDistance: number;
    exposure: number;
  }[];
}

export interface GraphNode {
  id: string;
  ip: string;
  role: "workstation" | "server" | "gateway" | "router" | "external" | "attacker";
  degree: number;
  inDegree: number;
  outDegree: number;
  x?: number;
  y?: number;
  anomalyLevel: number; // 0 (normal) to 1 (high error)
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  flowId: string;
  protocol: string;
  reconstructionError: number;
  label: AttackCategory;
  packets: number;
  srcBytes: number;
}

export interface BenchmarkTask {
  taskId: number;
  taskName: string;
  datasetName: string; // e.g. "NF-UNSW-NB15-v2", "AnoShift Task 1"
  primaryAttacks: AttackCategory[];
  totalFlows: number;
  description: string;
}

export interface EvaluationMetrics {
  precision: number;
  recall: number;
  f1Score: number;
  prAuc: number;
  fpr: number; // False Positive Rate
  bwt: number; // Backward Transfer (anti-forgetting, -1 to +1, higher is better)
  fwt: number; // Forward Transfer
  avgAccuracy: number;
  memoryEntriesCount: number;
  timeToRecognitionWindows: number; // windows before promotion to effector
}

export interface AblationConfig {
  enableGNN: boolean; // GNN E-GraphSAGE topological encoding vs flat MLP
  enableTiering: boolean; // 3-Tier memory vs single flat buffer
  enableAffinityMaturation: boolean; // Dynamic key refinement vs frozen keys
  enableDecay: boolean; // Memory decay and demotion
}

export interface BaselineComparison {
  name: string; // e.g. "IMGN (Proposed)", "Static E-GraphSAGE", "EL-GNN (EWC)", "TAMR (Replay)", "Naive Fine-Tune", "Joint Training"
  type: "proposed" | "baseline" | "upper_bound";
  f1CurrentTask: number;
  f1PreviousTasks: number; // measure of memory retention
  bwtForgetting: number; // Negative means forgetting
  trainTimePerWindowMs: number;
  memorySize: string;
  description: string;
}

export interface AiAnalysisResult {
  predictedCategory: string;
  confidenceScore: number;
  isNovelThreat: boolean;
  immuneAnalogyExplanation: string;
  technicalThreatSummary: string;
  recommendedAction: string;
  suggestedAffinityStep: string;
}
