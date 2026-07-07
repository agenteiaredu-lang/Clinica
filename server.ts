import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // Gemini API client lazy initialization
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is required but missing.");
      }
      aiClient = new GoogleGenAI({ apiKey });
    }
    return aiClient;
  }

  // API endpoint for chatbot
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, role } = req.body;
      let ai;
      try {
        ai = getAI();
      } catch (keyErr: any) {
        return res.json({ 
          reply: "⚠️ El servicio de Inteligencia Artificial (Gemini) no está completamente configurado (falta GEMINI_API_KEY). Sin embargo, puedes seguir usando todas las funciones de agenda, historial y Firebase de Clínica Modena de forma normal. ¡Prueba a agregar citas o revisar el historial clínico!",
          error: keyErr.message 
        });
      }

      // Setup system instructions based on role
      let systemInstruction = "Eres un asistente virtual de la Clínica Modena. Tu objetivo es ayudar a los pacientes y doctores con consultas sobre citas, especialidades médicas, servicios clínicos y dudas generales de salud. Sé empático, profesional y claro. Recuerda que no reemplazas a un médico real y debes aconsejar consultar con un profesional para diagnósticos médicos. Habla siempre en español.";
      if (role === "doctor-assistant") {
        systemInstruction = "Eres un asistente de inteligencia artificial para el personal médico de la Clínica Modena. Ayudas a resumir historiales clínicos, sugerir diagnósticos diferenciales basados en síntomas reportados (siempre indicando que es una sugerencia), redactar notas y optimizar la agenda del día. Sé técnico, conciso y profesional. Habla siempre en español.";
      }

      // Convert history to structure for Gemini Chat
      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.content || msg.text }]
          });
        }
      }

      // Add the new message
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      const replyText = response.text || "Lo siento, no he podido procesar tu solicitud.";
      res.json({ reply: replyText });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Error al procesar la solicitud con Gemini AI" });
    }
  });

  // Serve static/assets or use Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
