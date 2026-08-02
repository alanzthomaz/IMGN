import React, { useState, useEffect, useRef } from "react";
import { ViewTab, Navbar } from "./components/Navbar";
import { TrafficSimulator } from "./components/TrafficSimulator";
import { NetworkGraphCanvas } from "./components/NetworkGraphCanvas";
import { LatentSpaceView } from "./components/LatentSpaceView";
import { ImmuneMemoryInspector } from "./components/ImmuneMemoryInspector";
import { ContinualLearningMetrics } from "./components/ContinualLearningMetrics";
import { BaselineComparisonView } from "./components/BaselineComparison";
import { AiAnalystDrawer } from "./components/AiAnalystDrawer";

import { NetFlow, MemoryEntry, MemoryTier, AblationConfig, AttackCategory } from "./types";
import { BENCHMARK_TASKS, INITIAL_NETWORK_NODES, generateDatasetFlowsForTask } from "./data/datasets";
import {
  ImmuneMemoryEngine,
  SEED_MEMORY_ENTRIES,
  calculateMetrics,
} from "./utils/gnnEngine";

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>("simulator");
  const [currentTaskId, setCurrentTaskId] = useState<number>(1);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [windowCount, setWindowCount] = useState<number>(1);

  // Ablation Study Configuration
  const [ablationConfig, setAblationConfig] = useState<AblationConfig>({
    enableGNN: true,
    enableTiering: true,
    enableAffinityMaturation: true,
    enableDecay: true,
  });

  // Engine & Memory State
  const engineRef = useRef<ImmuneMemoryEngine>(
    new ImmuneMemoryEngine(SEED_MEMORY_ENTRIES, ablationConfig)
  );

  const [memoryEntries, setMemoryEntries] = useState<MemoryEntry[]>(
    SEED_MEMORY_ENTRIES
  );
  const [flows, setFlows] = useState<NetFlow[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [taskAccuracies, setTaskAccuracies] = useState<Record<number, number>>({
    1: 0.965,
    2: 0.958,
    3: 0.952,
    4: 0.948,
  });

  // AI Analyst Drawer State
  const [selectedFlowForAi, setSelectedFlowForAi] = useState<NetFlow | null>(null);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);

  const currentTask =
    BENCHMARK_TASKS.find((t) => t.taskId === currentTaskId) || BENCHMARK_TASKS[0];

  // Sync engine config on ablation change
  useEffect(() => {
    engineRef.current.setConfig(ablationConfig);
  }, [ablationConfig]);

  // Load initial flows for current task
  useEffect(() => {
    const rawFlows = generateDatasetFlowsForTask(currentTaskId, 1, windowCount);
    const { processedFlows, updatedMemory, alerts: newAlerts } =
      engineRef.current.processFlows(rawFlows, windowCount);

    setFlows(processedFlows);
    setMemoryEntries([...updatedMemory]);
    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev].slice(0, 10));
    }
  }, [currentTaskId]);

  // Simulation tick timer (advance window & generate streaming traffic)
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setWindowCount((prevWindow) => {
        const nextWindow = prevWindow + 1;

        // Generate batch of 8 new flows
        const newRawFlows = generateDatasetFlowsForTask(currentTaskId, 1, nextWindow).slice(0, 8);

        const { processedFlows, updatedMemory, alerts: newAlerts } =
          engineRef.current.processFlows(newRawFlows, nextWindow);

        setFlows((prevFlows) => [...prevFlows, ...processedFlows].slice(-60));
        setMemoryEntries([...updatedMemory]);

        if (newAlerts.length > 0) {
          setAlerts((prev) => [...newAlerts, ...prev].slice(0, 10));
        }

        return nextWindow;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isSimulating, currentTaskId]);

  // Manual Attack Injection
  const handleInjectAttack = (attackType: AttackCategory) => {
    const injectedFlow: NetFlow = {
      id: `fl-inject-${Date.now().toString().slice(-4)}`,
      timestamp: Date.now(),
      windowId: windowCount,
      srcIp: "45.33.32.156",
      dstIp: "192.168.1.10",
      srcPort: 54321,
      dstPort: 80,
      protocol: "TCP",
      duration: 12.5,
      srcBytes: 14500,
      dstBytes: 220,
      packets: 45,
      flags: ["SYN", "ACK"],
      groundTruthLabel: attackType,
      gnnEmbedding: [0.15, 0.82, 0.38, -0.42, 0.61, 0.09, -0.21, 0.52],
      reconstructionError: 0.428,
      isNonSelfCandidate: true,
      predictedLabel: attackType,
      confidence: 0.88,
    };

    const { processedFlows, updatedMemory, alerts: newAlerts } =
      engineRef.current.processFlows([injectedFlow], windowCount);

    setFlows((prev) => [...prev, ...processedFlows].slice(-60));
    setMemoryEntries([...updatedMemory]);
    if (newAlerts.length > 0) {
      setAlerts((prev) => [...newAlerts, ...prev].slice(0, 10));
    }
  };

  // Task Switcher
  const handleChangeTask = (taskId: number) => {
    setCurrentTaskId(taskId);
    setWindowCount((w) => w + 1);
  };

  // Tier Promotion / Demotion
  const handleUpdateTier = (entryId: string, newTier: MemoryTier) => {
    engineRef.current.updateEntryTier(entryId, newTier);
    setMemoryEntries([...engineRef.current.getMemory()]);
  };

  // Entry Deletion
  const handleDeleteEntry = (entryId: string) => {
    engineRef.current.deleteEntry(entryId);
    setMemoryEntries([...engineRef.current.getMemory()]);
  };

  // Reset Engine
  const handleReset = () => {
    engineRef.current = new ImmuneMemoryEngine(SEED_MEMORY_ENTRIES, ablationConfig);
    setMemoryEntries(SEED_MEMORY_ENTRIES);
    setWindowCount(1);
    setAlerts([]);
    const rawFlows = generateDatasetFlowsForTask(currentTaskId, 1);
    const { processedFlows } = engineRef.current.processFlows(rawFlows, 1);
    setFlows(processedFlows);
  };

  // AI Selection
  const handleSelectFlowForAnalysis = (flow: NetFlow) => {
    setSelectedFlowForAi(flow);
    setIsAiDrawerOpen(true);
  };

  const currentMetrics = calculateMetrics(flows, memoryEntries.length);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSimulating={isSimulating}
        onToggleSimulate={() => setIsSimulating(!isSimulating)}
        onReset={handleReset}
        onOpenAiAnalyst={() => {
          if (flows.length > 0) {
            setSelectedFlowForAi(flows[flows.length - 1]);
          }
          setIsAiDrawerOpen(true);
        }}
        currentTaskName={currentTask.taskName}
        windowCount={windowCount}
      />

      {/* Main App Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Live Event Alerts Ticker */}
        {alerts.length > 0 && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-md flex items-center space-x-3 overflow-hidden text-xs">
            <span className="shrink-0 font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Immune Memory Ticker
            </span>
            <div className="flex-1 overflow-x-auto whitespace-nowrap text-slate-300 font-mono scrollbar-none">
              {alerts[0]}
            </div>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === "simulator" && (
          <TrafficSimulator
            currentTask={currentTask}
            onChangeTask={handleChangeTask}
            isSimulating={isSimulating}
            onToggleSimulate={() => setIsSimulating(!isSimulating)}
            flows={flows}
            windowCount={windowCount}
            onInjectAttack={handleInjectAttack}
            onSelectFlowForAnalysis={handleSelectFlowForAnalysis}
          />
        )}

        {activeTab === "topology" && (
          <NetworkGraphCanvas
            nodes={INITIAL_NETWORK_NODES}
            flows={flows}
            onSelectFlowForAnalysis={handleSelectFlowForAnalysis}
          />
        )}

        {activeTab === "latent" && (
          <LatentSpaceView
            flows={flows}
            memoryEntries={memoryEntries}
            onSelectFlowForAnalysis={handleSelectFlowForAnalysis}
          />
        )}

        {activeTab === "memory" && (
          <ImmuneMemoryInspector
            memoryEntries={memoryEntries}
            onUpdateTier={handleUpdateTier}
            onDeleteEntry={handleDeleteEntry}
            windowCount={windowCount}
          />
        )}

        {activeTab === "cl_metrics" && (
          <ContinualLearningMetrics
            metrics={currentMetrics}
            currentTask={currentTask}
            taskAccuracies={taskAccuracies}
          />
        )}

        {activeTab === "baselines" && (
          <BaselineComparisonView
            ablationConfig={ablationConfig}
            onUpdateAblation={(key, val) =>
              setAblationConfig((prev) => ({ ...prev, [key]: val }))
            }
            currentTask={currentTaskId}
          />
        )}
      </main>

      {/* Gemini AI Analyst Drawer */}
      <AiAnalystDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        selectedFlow={selectedFlowForAi}
        datasetContext={currentTask.datasetName}
      />
    </div>
  );
}
