import type { AnalysisResult, StudentPayload } from "@/lib/types";
import { isAllowedReferenceUrl } from "@/lib/official-links";

export type LlmProvider = "grok" | "groq" | "gemini" | "huggingface";

function grokApiKey(): string | undefined {
  return (
    process.env.GROK_API_KEY?.trim() || process.env.XAI_API_KEY?.trim()
  );
}

/** Groq console keys look like `gsk_...`; xAI Grok keys do not — route correctly when users label env `GROK_API_KEY`. */
function looksLikeGroqApiKey(key: string): boolean {
  return key.startsWith("gsk_");
}

function skipGemini(): boolean {
  const v = process.env.SKIP_GEMINI?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

function huggingFaceToken(): string | undefined {
  return (
    process.env.HUGGINGFACE_API_TOKEN?.trim() ||
    process.env.HF_TOKEN?.trim()
  );
}

function stripJsonFence(text: string): string {
  const t = text.trim();
  if (t.startsWith("```")) {
    return t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }
  return t;
}

function validateAnalysis(parsed: unknown): AnalysisResult | null {
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Record<string, unknown>;
  if (!Array.isArray(p.cheapUniversities)) return null;
  if (typeof p.scholarshipOutlook !== "string") return null;
  if (typeof p.visaSuccessOutlook !== "string") return null;
  if (!Array.isArray(p.prFriendlyCountries)) return null;

  const cheapUniversities = p.cheapUniversities.filter(
    (u): u is AnalysisResult["cheapUniversities"][number] =>
      !!u &&
      typeof u === "object" &&
      typeof (u as { name?: unknown }).name === "string" &&
      typeof (u as { country?: unknown }).country === "string" &&
      typeof (u as { estAnnualTuitionUsd?: unknown }).estAnnualTuitionUsd ===
        "string" &&
      typeof (u as { note?: unknown }).note === "string",
  );

  const prFriendlyCountries = p.prFriendlyCountries.filter(
    (x): x is AnalysisResult["prFriendlyCountries"][number] =>
      !!x &&
      typeof x === "object" &&
      typeof (x as { country?: unknown }).country === "string" &&
      typeof (x as { rationale?: unknown }).rationale === "string",
  );

  if (cheapUniversities.length === 0) return null;

  let scholarshipOpportunities: string[] = [];
  if (Array.isArray(p.scholarshipOpportunities)) {
    scholarshipOpportunities = p.scholarshipOpportunities
      .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      .map((x) => x.trim().slice(0, 500))
      .slice(0, 10);
  }

  let budgetComparison: AnalysisResult["budgetComparison"] = {
    headline: "",
    peers: [],
  };
  if (p.budgetComparison && typeof p.budgetComparison === "object") {
    const bc = p.budgetComparison as Record<string, unknown>;
    const headline =
      typeof bc.headline === "string" ? bc.headline.trim().slice(0, 900) : "";
    const rawPeers = Array.isArray(bc.peers) ? bc.peers : [];
    const peers = rawPeers
      .filter(
        (row): row is AnalysisResult["budgetComparison"]["peers"][number] =>
          !!row &&
          typeof row === "object" &&
          typeof (row as { country?: unknown }).country === "string" &&
          typeof (row as { verdict?: unknown }).verdict === "string" &&
          typeof (row as { rationale?: unknown }).rationale === "string",
      )
      .map((row) => ({
        country: row.country.trim().slice(0, 80),
        verdict: row.verdict.trim().slice(0, 120),
        rationale: row.rationale.trim().slice(0, 500),
      }))
      .slice(0, 5);
    budgetComparison = { headline, peers };
  }

  const disclaimer =
    typeof p.disclaimer === "string" && p.disclaimer.length > 0
      ? p.disclaimer
      : "AI-generated orientation — verify everything on official sources.";

  let referenceLinks: AnalysisResult["referenceLinks"] = [];
  if (Array.isArray(p.referenceLinks)) {
    referenceLinks = p.referenceLinks
      .filter(
        (L): L is AnalysisResult["referenceLinks"][number] =>
          !!L &&
          typeof L === "object" &&
          typeof (L as { label?: unknown }).label === "string" &&
          typeof (L as { url?: unknown }).url === "string",
      )
      .filter((L) => isAllowedReferenceUrl(L.url));
  }

  return {
    cheapUniversities,
    scholarshipOpportunities,
    scholarshipOutlook: p.scholarshipOutlook,
    visaSuccessOutlook: p.visaSuccessOutlook,
    prFriendlyCountries,
    budgetComparison,
    disclaimer,
    referenceLinks,
  };
}

function buildMessages(payload: StudentPayload) {
  const system =
    'You advise Pakistani students planning study abroad (FSC/Intermediate or Pakistani bachelor\'s transcripts common). Return ONLY compact JSON with keys: cheapUniversities (array of {name, country, estAnnualTuitionUsd, note} — institutions or pathways in the student\'s countryPreference; estAnnualTuitionUsd must say USD if you give numbers, e.g. "~22k–35k USD/yr tuition estimate"), scholarshipOpportunities (array of 4–8 short strings: concrete scholarship types, intakes, or document edges), scholarshipOutlook (string — one paragraph summary), visaSuccessOutlook (string), prFriendlyCountries (array of {country, rationale}), budgetComparison (object: headline string tying budgetUsdAnnual to countryPreference; peers array of exactly 3 objects {country, verdict, rationale} comparing OTHER study countries to countryPreference for the SAME annual budget — verdict must say if each peer is usually better value, similar, or usually tougher at that budget vs the first choice), disclaimer (string), referenceLinks (array of {label, url} — 3 to 8 items, https only, official portals; never invent URLs). Avoid fake approval percentages — qualitative ranges only.';

  const user = JSON.stringify({
    profile: {
      fullName: payload.fullName,
      intermediateMarksPct: payload.intermediateMarksPct,
      cgpa: payload.cgpa,
      cgpaScale: payload.cgpaScale,
      budgetUsdAnnual: payload.budgetUsdAnnual,
      ielts: payload.ielts,
      countryPreference: payload.countryPreference,
      degree: payload.degree,
      intake: payload.intake,
    },
    instruction:
      "cheapUniversities must focus on countryPreference. scholarshipOpportunities must be actionable bullets. budgetComparison.peers must list three countries different from countryPreference and explain whether each is typically a better/same/worse budget fit versus countryPreference at budgetUsdAnnual. Include referenceLinks for official study/immigration pages. Discuss visa credibility for Pakistani passport holders only.",
  });

  return { system, user };
}

/** xAI Grok — OpenAI-compatible chat completions. */
async function analyzeWithGrok(
  payload: StudentPayload,
  apiKey: string,
): Promise<AnalysisResult | null> {
  const { system, user } = buildMessages(payload);
  const model = process.env.GROK_MODEL?.trim() || "grok-2-latest";
  const baseUrl =
    process.env.GROK_API_BASE_URL?.trim() || "https://api.x.ai/v1";

  const messages = [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];

  const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const baseBody = {
    model,
    temperature: 0.35,
    messages,
    max_tokens: 2500,
  };

  let res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...baseBody,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(baseBody),
    });
  }

  if (!res.ok) {
    console.error("Grok (xAI) error", res.status, await res.text().catch(() => ""));
    return null;
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) return null;

  try {
    return validateAnalysis(JSON.parse(stripJsonFence(raw)));
  } catch {
    return null;
  }
}

async function analyzeWithGroq(
  payload: StudentPayload,
  apiKey: string,
): Promise<AnalysisResult | null> {
  const { system, user } = buildMessages(payload);
  const model =
    process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  const messages = [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];

  const base = { model, temperature: 0.35, messages };

  let res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...base,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(base),
    });
  }

  if (!res.ok) {
    console.error("Groq error", res.status, await res.text().catch(() => ""));
    return null;
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) return null;

  try {
    return validateAnalysis(JSON.parse(stripJsonFence(raw)));
  } catch {
    return null;
  }
}

async function analyzeWithGemini(
  payload: StudentPayload,
  apiKey: string,
): Promise<AnalysisResult | null> {
  const { system, user } = buildMessages(payload);
  const model =
    process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    console.error(
      "Gemini error",
      res.status,
      await res.text().catch(() => ""),
    );
    return null;
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;

  try {
    return validateAnalysis(JSON.parse(stripJsonFence(raw)));
  } catch {
    return null;
  }
}

function extractResponsesOutputText(data: Record<string, unknown>): string | null {
  const direct = data.output_text;
  if (typeof direct === "string" && direct.length > 0) return direct;

  const output = data.output;
  if (!Array.isArray(output)) return null;

  const chunks: string[] = [];
  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (o.type === "message" && Array.isArray(o.content)) {
      for (const part of o.content) {
        if (
          part &&
          typeof part === "object" &&
          (part as { type?: string }).type === "output_text" &&
          typeof (part as { text?: string }).text === "string"
        ) {
          chunks.push((part as { text: string }).text);
        }
      }
    }
  }

  const joined = chunks.join("").trim();
  return joined.length > 0 ? joined : null;
}

/** Hugging Face Inference Providers via router (uses HF account credits / free tier). */
async function analyzeWithHuggingFace(
  payload: StudentPayload,
  token: string,
): Promise<AnalysisResult | null> {
  const { system, user } = buildMessages(payload);
  const model =
    process.env.HUGGINGFACE_MODEL?.trim() ||
    "meta-llama/Llama-3.2-3B-Instruct";

  const messages = [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];

  let res = await fetch("https://router.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1800,
      temperature: 0.35,
    }),
  });

  let raw: string | null = null;

  if (res.ok) {
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    raw = data.choices?.[0]?.message?.content ?? null;
  } else {
    const errBody = await res.text().catch(() => "");
    console.error("Hugging Face chat/completions", res.status, errBody);

    res = await fetch("https://router.huggingface.co/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions: system,
        input: user,
      }),
    });

    if (!res.ok) {
      console.error(
        "Hugging Face responses",
        res.status,
        await res.text().catch(() => ""),
      );
      return null;
    }

    const data = (await res.json()) as Record<string, unknown>;
    raw = extractResponsesOutputText(data);
  }

  if (!raw) return null;

  try {
    return validateAnalysis(JSON.parse(stripJsonFence(raw)));
  } catch {
    return null;
  }
}

/**
 * LLMs: `GROK_API_KEY` first — if value looks like Groq (`gsk_…`), call Groq; else xAI Grok.
 * Then standalone `GROQ_API_KEY`, then Gemini (unless SKIP_GEMINI), then Hugging Face.
 */
export async function analyzeWithFreeLlm(payload: StudentPayload): Promise<{
  analysis: AnalysisResult | null;
  provider: LlmProvider | null;
}> {
  const triedGroqKeys = new Set<string>();

  const primary = grokApiKey();
  if (primary) {
    if (looksLikeGroqApiKey(primary)) {
      triedGroqKeys.add(primary);
      const analysis = await analyzeWithGroq(payload, primary);
      if (analysis) return { analysis, provider: "groq" };
    } else {
      const analysis = await analyzeWithGrok(payload, primary);
      if (analysis) return { analysis, provider: "grok" };
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey && !triedGroqKeys.has(groqKey)) {
    const analysis = await analyzeWithGroq(payload, groqKey);
    if (analysis) return { analysis, provider: "groq" };
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && !skipGemini()) {
    const analysis = await analyzeWithGemini(payload, geminiKey);
    if (analysis) return { analysis, provider: "gemini" };
  }

  const hfToken = huggingFaceToken();
  if (hfToken) {
    const analysis = await analyzeWithHuggingFace(payload, hfToken);
    if (analysis) return { analysis, provider: "huggingface" };
  }

  return { analysis: null, provider: null };
}
