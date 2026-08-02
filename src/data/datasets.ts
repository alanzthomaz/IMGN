import { NetFlow, GraphNode, BenchmarkTask, AttackCategory } from "../types";

// Standard Hosts in Network Topology
export const INITIAL_NETWORK_NODES: GraphNode[] = [
  { id: "node-gw", ip: "192.168.1.1", role: "gateway", degree: 12, inDegree: 6, outDegree: 6, anomalyLevel: 0.05 },
  { id: "node-srv1", ip: "192.168.1.10", role: "server", degree: 15, inDegree: 10, outDegree: 5, anomalyLevel: 0.02 },
  { id: "node-srv2", ip: "192.168.1.11", role: "server", degree: 14, inDegree: 9, outDegree: 5, anomalyLevel: 0.03 },
  { id: "node-ws1", ip: "192.168.1.101", role: "workstation", degree: 4, inDegree: 2, outDegree: 2, anomalyLevel: 0.01 },
  { id: "node-ws2", ip: "192.168.1.102", role: "workstation", degree: 5, inDegree: 2, outDegree: 3, anomalyLevel: 0.02 },
  { id: "node-ws3", ip: "192.168.1.103", role: "workstation", degree: 3, inDegree: 1, outDegree: 2, anomalyLevel: 0.01 },
  { id: "node-ext1", ip: "203.0.113.45", role: "external", degree: 8, inDegree: 4, outDegree: 4, anomalyLevel: 0.08 },
  { id: "node-ext2", ip: "198.51.100.22", role: "external", degree: 6, inDegree: 3, outDegree: 3, anomalyLevel: 0.10 },
  { id: "node-atk1", ip: "45.33.32.156", role: "attacker", degree: 18, inDegree: 2, outDegree: 16, anomalyLevel: 0.88 },
  { id: "node-atk2", ip: "185.220.101.5", role: "attacker", degree: 22, inDegree: 3, outDegree: 19, anomalyLevel: 0.94 },
];

export const BENCHMARK_TASKS: BenchmarkTask[] = [
  {
    taskId: 1,
    taskName: "Task 1: Normal + DoS Floods",
    datasetName: "NF-UNSW-NB15-v2",
    primaryAttacks: ["Benign", "DoS-Slowloris", "DoS-UDPFlood"],
    totalFlows: 120,
    description: "Initial baseline training task. Establishes benign self-manifold and encounters HTTP Slowloris & UDP Flood volumetric attacks.",
  },
  {
    taskId: 2,
    taskName: "Task 2: Reconnaissance & PortScans",
    datasetName: "NF-CSE-CIC-IDS2018-v2",
    primaryAttacks: ["Benign", "PortScan-SYN", "PortScan-FIN"],
    totalFlows: 140,
    description: "Task shift introduce stealthy fan-out SYN and FIN sweeps targeting multi-host subnets.",
  },
  {
    taskId: 3,
    taskName: "Task 3: Mirai Botnet & C2 Beaconing",
    datasetName: "CTU-13",
    primaryAttacks: ["Benign", "Botnet-Mirai", "Ransomware-C2"],
    totalFlows: 160,
    description: "Evaluates memory recall on recurring infection vectors and periodic encrypted Command & Control channels.",
  },
  {
    taskId: 4,
    taskName: "Task 4: Distribution Shift (Exfiltration)",
    datasetName: "AnoShift (Time Shift)",
    primaryAttacks: ["Benign", "Data-Exfiltration", "Lateral-Movement", "Novel-Unknown"],
    totalFlows: 180,
    description: "Severe temporal concept drift! Evaluates backward transfer (BWT anti-forgetting) and zero-day novel non-self detection.",
  },
];

// Seed generator for synthetic flow vectors
function generateVector(dim: number, seedOffset: number, noise: number = 0.05): number[] {
  const vec: number[] = [];
  for (let i = 0; i < dim; i++) {
    const base = Math.sin(seedOffset + i * 1.5) * 0.8;
    const rnd = (Math.random() - 0.5) * noise;
    vec.push(Number((base + rnd).toFixed(3)));
  }
  return vec;
}

export function generateDatasetFlowsForTask(
  taskId: number,
  windowCount: number = 5,
  startWindow: number = 1
): NetFlow[] {
  const flows: NetFlow[] = [];
  let flowCounter = 1;

  for (let w = startWindow; w < startWindow + windowCount; w++) {
    const baseTime = Date.now() - (startWindow + windowCount - w) * 3000;

    // Determine attack distribution based on task
    let categories: AttackCategory[] = ["Benign", "Benign", "Benign"];
    if (taskId === 1) {
      categories.push("DoS-Slowloris", "DoS-UDPFlood");
    } else if (taskId === 2) {
      categories.push("PortScan-SYN", "PortScan-FIN", "DoS-Slowloris");
    } else if (taskId === 3) {
      categories.push("Botnet-Mirai", "Ransomware-C2", "PortScan-SYN");
    } else {
      categories.push("Data-Exfiltration", "Lateral-Movement", "Novel-Unknown", "Botnet-Mirai");
    }

    const flowPerWindow = 12;
    for (let f = 0; f < flowPerWindow; f++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const isBenign = category === "Benign";

      let srcIp = "192.168.1.10" + (f % 4);
      let dstIp = "192.168.1.1";
      let srcPort = 49152 + (f * 123) % 10000;
      let dstPort = 80;
      let protocol: "TCP" | "UDP" | "ICMP" = "TCP";
      let duration = 0.1 + Math.random() * 2;
      let srcBytes = Math.floor(200 + Math.random() * 800);
      let dstBytes = Math.floor(400 + Math.random() * 1200);
      let packets = Math.floor(4 + Math.random() * 10);
      let flags = ["SYN", "ACK"];

      // Customize flow characteristics per attack type
      if (category === "DoS-Slowloris") {
        srcIp = "45.33.32.156";
        dstIp = "192.168.1.10";
        dstPort = 80;
        duration = 15.4 + Math.random() * 10;
        srcBytes = 120;
        dstBytes = 80;
        packets = 25;
        flags = ["ACK", "PUSH"];
      } else if (category === "DoS-UDPFlood") {
        srcIp = "185.220.101.5";
        dstIp = "192.168.1.10";
        protocol = "UDP";
        dstPort = 53;
        srcBytes = 145000;
        dstBytes = 320;
        packets = 1200;
        flags = [];
      } else if (category === "PortScan-SYN") {
        srcIp = "45.33.32.156";
        dstIp = "192.168.1." + (10 + (f % 5));
        dstPort = 20 + (f * 17) % 500;
        flags = ["SYN"];
        packets = 1;
        srcBytes = 64;
        dstBytes = 0;
      } else if (category === "Botnet-Mirai") {
        srcIp = "192.168.1.102"; // Infected internal host
        dstIp = "185.220.101.5";
        dstPort = 23;
        duration = 0.05;
        packets = 2;
        flags = ["SYN"];
      } else if (category === "Data-Exfiltration") {
        srcIp = "192.168.1.11";
        dstIp = "203.0.113.45";
        dstPort = 443;
        srcBytes = 850000;
        dstBytes = 1200;
        duration = 8.5;
        packets = 450;
      } else if (category === "Novel-Unknown") {
        srcIp = "198.51.100.22";
        dstIp = "192.168.1.10";
        dstPort = 8443;
        srcBytes = 34000;
        dstBytes = 2200;
        flags = ["URG", "PSH", "FIN"];
      }

      // Feature embedding seed based on category
      let seedOffset = 0.1;
      if (category === "DoS-Slowloris") seedOffset = 1.8;
      else if (category === "DoS-UDPFlood") seedOffset = 2.4;
      else if (category === "PortScan-SYN") seedOffset = 3.2;
      else if (category === "PortScan-FIN") seedOffset = 3.9;
      else if (category === "Botnet-Mirai") seedOffset = 4.7;
      else if (category === "Data-Exfiltration") seedOffset = 5.5;
      else if (category === "Lateral-Movement") seedOffset = 6.2;
      else if (category === "Ransomware-C2") seedOffset = 7.1;
      else if (category === "Novel-Unknown") seedOffset = 8.5;

      const gnnEmbedding = generateVector(8, seedOffset, 0.08);

      // Autoencoder reconstruction error simulation
      // Benign has low error (< 0.10), attacks have high error (> 0.20)
      const baseRecError = isBenign ? 0.02 + Math.random() * 0.06 : 0.25 + Math.random() * 0.65;

      const uniqueHash = Math.random().toString(36).substring(2, 7);
      flows.push({
        id: `fl-${taskId}-${w}-${flowCounter++}-${uniqueHash}`,
        timestamp: baseTime + f * 200,
        windowId: w,
        srcIp,
        dstIp,
        srcPort,
        dstPort,
        protocol,
        duration: Number(duration.toFixed(2)),
        srcBytes,
        dstBytes,
        packets,
        flags,
        groundTruthLabel: category,
        gnnEmbedding,
        reconstructionError: Number(baseRecError.toFixed(4)),
        isNonSelfCandidate: baseRecError > 0.12,
        predictedLabel: isBenign ? "Benign" : "Novel-Unknown",
        confidence: isBenign ? 0.98 : 0.60,
        nodeDegree: Math.floor(2 + Math.random() * 12),
        clusterDensity: Number((0.4 + Math.random() * 0.5).toFixed(2)),
      });
    }
  }

  return flows;
}
