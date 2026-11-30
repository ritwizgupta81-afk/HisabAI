import type { Request, Response as ExpressResponse } from "express";

const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-3.8-flash"] as const;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const GEMINI_REQUEST_TIMEOUT_MS = 20_000;

export async function transcribeVoice(req: Request, res: ExpressResponse) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: "Gemini voice transcription is not configured. You can still type your command." });
  }

  const audio = Buffer.isBuffer(req.body) ? req.body : null;
  if (!audio || audio.length === 0) {
    return res.status(400).json({ message: "No audio was received. Please try recording again." });
  }
  if (audio.length > MAX_AUDIO_BYTES) {
    return res.status(413).json({ message: "That voice clip is too large. Keep recordings under 20 seconds and try again." });
  }

  const contentType = String(req.headers["content-type"] || "audio/webm").split(";")[0];
  const language = req.query.language === "hi" ? "hi" : "en";
  const requestBody = {
    contents: [{
      parts: [
        {
          text: `Transcribe this short shop-assistant voice clip faithfully. Return only the spoken words as plain text, with no explanation or answer. Preserve Hindi, English, Hinglish, customer names, rupee amounts, quantities, and product names exactly. The expected language is ${language === "hi" ? "Hindi" : "English or Hinglish"}.`,
        },
        { inline_data: { mime_type: contentType, data: audio.toString("base64") } },
      ],
    }],
    generationConfig: { temperature: 0, maxOutputTokens: 512 },
  };

  try {
    let response: globalThis.Response | null = null;
    let payload: any = {};
    let usedModel: (typeof GEMINI_MODELS)[number] = GEMINI_MODELS[0];

    for (const model of GEMINI_MODELS) {
      usedModel = model;
      response = await fetch(`${GEMINI_API_BASE_URL}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(GEMINI_REQUEST_TIMEOUT_MS),
      });
      const responseText = await response.text();
      try { payload = responseText ? JSON.parse(responseText) : {}; } catch { payload = {}; }

      const providerMessage = typeof payload?.error?.message === "string" ? payload.error.message : "";
      const modelUnavailable = response.status === 404 && /no longer available|not found|is not available/i.test(providerMessage);
      if (response.ok || !modelUnavailable || model === GEMINI_MODELS.at(-1)) break;
      console.warn(`[Voice] ${model} unavailable; retrying with ${GEMINI_MODELS[1]}`);
    }

    if (!response?.ok) {
      console.error("[Voice] Gemini transcription failed", response?.status, payload?.error?.message || response?.statusText);
      const providerMessage = typeof payload?.error?.message === "string" ? payload.error.message : "";
      const message = response?.status === 401 || response?.status === 403
        ? "Gemini rejected the API key. Check the server-side Gemini configuration."
        : response?.status === 404 && /no longer available|not found|is not available/i.test(providerMessage)
          ? "No configured Gemini voice model is available for this API account. Check the Gemini project model access."
          : "Gemini could not transcribe that clip. Please try again or type your command.";
      return res.status(502).json({ message });
    }

    const text = Array.isArray(payload?.candidates?.[0]?.content?.parts)
      ? payload.candidates[0].content.parts.map((part: any) => typeof part?.text === "string" ? part.text : "").join(" ").trim()
      : "";
    if (!text) return res.status(422).json({ message: "No speech was detected. Try speaking a little closer to the microphone." });
    return res.json({ text, model: usedModel, language });
  } catch (error) {
    console.error("[Voice] Gemini request failed", error instanceof Error ? error.message : "unknown error");
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return res.status(timedOut ? 504 : 502).json({
      message: timedOut
        ? "Gemini took too long to transcribe that clip. Please try again or type your command."
        : "The Gemini speech service is unavailable. Please try again or type your command.",
    });
  }
}
