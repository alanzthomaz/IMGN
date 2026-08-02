import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Initialize Gemini AI Client lazily/safely
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", system: "IMGN Backend" });
  });

  // Flow Ingestion REST API Endpoint for External Devices / Log Forwarders
  app.post("/api/v1/ingest/flow", (req, res) => {
    try {
      const { srcIp, dstIp, srcPort, dstPort, protocol, duration, srcBytes, dstBytes, packets, flags } = req.body;

      if (!srcIp || !dstIp) {
        return res.status(400).json({
          error: "Missing required fields: srcIp and dstIp are mandatory."
        });
      }

      // Compute simple heuristic self-reconstruction error score
      const totalBytes = Number(srcBytes || 0) + Number(dstBytes || 0);
      const isHighVolume = totalBytes > 500000;
      const isKnownPort = [80, 443, 53, 22, 8080].includes(Number(dstPort));
      const simulatedRecError = !isKnownPort || isHighVolume ? 0.35 + Math.random() * 0.4 : 0.03 + Math.random() * 0.05;

      const flowRecord = {
        id: `ext-fl-${Date.now()}`,
        timestamp: Date.now(),
        srcIp,
        dstIp,
        srcPort: Number(srcPort) || 0,
        dstPort: Number(dstPort) || 80,
        protocol: (protocol || "TCP").toUpperCase(),
        duration: Number(duration) || 1.0,
        srcBytes: Number(srcBytes) || 0,
        dstBytes: Number(dstBytes) || 0,
        packets: Number(packets) || 1,
        flags: Array.isArray(flags) ? flags : [flags || "SYN"],
        reconstructionError: simulatedRecError,
        isNonSelfCandidate: simulatedRecError > 0.12,
        status: simulatedRecError > 0.12 ? "FLAGGED_NON_SELF" : "BENIGN_SELF"
      };

      res.status(201).json({
        success: true,
        message: "Flow ingested and processed by IMGN Autoencoder Self-Model",
        processedFlow: flowRecord
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Gemini Anomaly & Immune Memory AI Intelligence Analyst
  app.post("/api/gemini/analyze-anomaly", async (req, res) => {
    try {
      const { flow, memoryMatches, reconstructionError, datasetContext } = req.body;

      const prompt = `You are the IMGN (Immune Memory Graph Network) Bio-AI Security Intelligence Analyst.
Analyze this "non-self" network flow candidate flagged by the Autoencoder Self-Model:

Flow Details:
- Source IP: ${flow.srcIp}:${flow.srcPort}
- Destination IP: ${flow.dstIp}:${flow.dstPort}
- Protocol: ${flow.protocol}
- Flow Duration: ${flow.duration}s
- Bytes Sent: ${flow.srcBytes} | Bytes Received: ${flow.dstBytes}
- Packet Count: ${flow.packets}
- Flags: ${flow.flags?.join(", ") || "N/A"}
- Autoencoder Reconstruction Error: ${reconstructionError.toFixed(4)} (Threshold: ${flow.threshold || 0.12})
- GNN Topology Context: Node degree ${flow.nodeDegree || 3}, k-hop cluster density ${flow.clusterDensity || 0.85}

Immune Memory Soft-Attention Matches:
${JSON.stringify(memoryMatches, null, 2)}

Dataset / Task Stream Context: ${datasetContext || "Live NetFlow Stream"}

Provide a structured analysis in JSON with the following fields:
{
  "predictedCategory": "Short string label (e.g. DoS-Slowloris, PortScan-Syn, Botnet-Mirai, Exfiltration-DNS, Unknown Novel Anomaly)",
  "confidenceScore": number between 0.0 and 1.0,
  "isNovelThreat": boolean,
  "immuneAnalogyExplanation": "Explain this detection using biological immune analogies (e.g., T-cell receptor binding, antigen affinity maturation, memory cell recall vs naive cell activation)",
  "technicalThreatSummary": "Concise technical explanation of why the flow topology and feature profile deviate from normal self-behavior",
  "recommendedAction": "Actionable security recommendation (e.g. Promote to Effector Memory, Isolate Node 192.168.1.45, Create Firewall Filter rule)",
  "suggestedAffinityStep": "How affinity maturation should adjust the memory vector key"
}`;

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const analysisText = response.text || "{}";
      const parsed = JSON.parse(analysisText);

      res.json({ success: true, analysis: parsed });
    } catch (error: any) {
      console.error("Gemini Analysis Error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to analyze anomaly with Gemini AI",
      });
    }
  });

  // Vite middleware for dev / static for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[IMGN Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
