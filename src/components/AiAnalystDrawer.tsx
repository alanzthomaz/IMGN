import React, { useState } from "react";
import { NetFlow, AiAnalysisResult } from "../types";
import { Sparkles, X, BrainCircuit, ShieldAlert, Cpu, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

interface AiAnalystDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFlow: NetFlow | null;
  datasetContext: string;
}

export const AiAnalystDrawer: React.FC<AiAnalystDrawerProps> = ({
  isOpen,
  onClose,
  selectedFlow,
  datasetContext,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunAnalysis = async () => {
    if (!selectedFlow) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/gemini/analyze-anomaly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flow: selectedFlow,
          reconstructionError: selectedFlow.reconstructionError,
          memoryMatches: selectedFlow.memoryMatch ? [selectedFlow.memoryMatch] : [],
          datasetContext,
        }),
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAnalysis(data.analysis);
      } else {
        setError(data.error || "Failed to analyze anomaly");
      }
    } catch (err: any) {
      setError(err.message || "Server connection error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-teal-500 p-0.5 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-slate-950 font-bold" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">IMGN AI Immune Intelligence Analyst</h3>
              <p className="text-[10px] text-slate-400">Powered by Gemini 3.6 Flash</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs text-slate-300">
          {selectedFlow ? (
            <>
              {/* Selected Flow Summary */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Selected Flow ID:</span>
                  <span className="text-slate-200 font-bold">{selectedFlow.id}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Src IP → Dst IP:</span>
                  <span className="text-slate-200">
                    {selectedFlow.srcIp}:{selectedFlow.srcPort} → {selectedFlow.dstIp}:{selectedFlow.dstPort}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>AE Reconstruction Error:</span>
                  <span className="text-rose-400 font-bold">
                    {selectedFlow.reconstructionError.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Ground Truth Label:</span>
                  <span className="text-amber-300 font-bold">{selectedFlow.groundTruthLabel}</span>
                </div>
              </div>

              {/* Action Button to trigger AI */}
              <button
                onClick={handleRunAnalysis}
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-teal-600 via-cyan-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
                    <span>Analyzing Non-Self Antigen Vectors...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    <span>Run Gemini AI Immune Threat Analysis</span>
                  </>
                )}
              </button>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs">
                  {error}
                </div>
              )}

              {/* Analysis Results Display */}
              {analysis && (
                <div className="space-y-4 animate-fade-in">
                  {/* Category & Confidence Badge */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        AI Predicted Threat
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          analysis.isNovelThreat
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {analysis.isNovelThreat ? "Novel Non-Self Threat" : "Known Threat"}
                      </span>
                    </div>
                    <div className="text-base font-bold text-slate-100 flex items-center justify-between">
                      <span>{analysis.predictedCategory}</span>
                      <span className="text-emerald-400 font-mono text-sm">
                        {(analysis.confidenceScore * 100).toFixed(0)}% Conf
                      </span>
                    </div>
                  </div>

                  {/* Biological Immune Analogy Explanation */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-200 flex items-center space-x-2">
                      <BrainCircuit className="w-4 h-4 text-cyan-400" />
                      <span>Biological Immune System Analogy</span>
                    </h4>
                    <p className="text-slate-300 leading-relaxed font-sans text-xs">
                      {analysis.immuneAnalogyExplanation}
                    </p>
                  </div>

                  {/* Technical Threat Summary */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-200 flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-amber-400" />
                      <span>GNN Topology & Flow Features</span>
                    </h4>
                    <p className="text-slate-300 leading-relaxed font-sans text-xs">
                      {analysis.technicalThreatSummary}
                    </p>
                  </div>

                  {/* Recommended Action & Affinity Step */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-200 flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Recommended Action & Maturation</span>
                    </h4>
                    <p className="text-emerald-300 font-medium text-xs">
                      {analysis.recommendedAction}
                    </p>
                    <p className="text-slate-400 text-[11px] font-mono italic">
                      Affinity Step: {analysis.suggestedAffinityStep}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
              <p>Select any flow from the live feed or graph canvas to analyze with Gemini AI.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
