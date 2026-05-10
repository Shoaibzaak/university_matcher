import { getMongoClient } from "@/lib/mongodb";
import { buildFallbackAnalysis } from "@/lib/analysis-fallback";
import { analyzeWithFreeLlm } from "@/lib/llm-analyze";
import { ensureAnalysisExtras } from "@/lib/analysis-extras";
import {
  buildReferenceLinksForPreference,
  mergeReferenceLinks,
} from "@/lib/official-links";
import type {
  AnalysisResult,
  AnalysisSource,
  CgpaScale,
  StudentPayload,
} from "@/lib/types";
import { validatePakistaniWhatsApp } from "@/lib/pak-whatsapp";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_MAX = 120;

function clip(s: string, max = DEFAULT_MAX): string {
  const t = s.trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}

type ValidationOk = { ok: true; value: StudentPayload };
type ValidationErr = { ok: false; error: string };

function validate(body: unknown): ValidationOk | ValidationErr {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const o = body as Record<string, unknown>;

  const fullName = typeof o.fullName === "string" ? clip(o.fullName, 200) : "";
  const email = typeof o.email === "string" ? o.email.trim().slice(0, 160) : "";
  const whatsappRaw =
    typeof o.whatsapp === "string" ? o.whatsapp.trim().slice(0, 40) : "";
  const countryPreference =
    typeof o.countryPreference === "string"
      ? clip(o.countryPreference)
      : "";
  const degree = typeof o.degree === "string" ? clip(o.degree) : "";
  const intake = typeof o.intake === "string" ? clip(o.intake) : "";

  const cgpa = Number(o.cgpa);
  const intermediateMarksPct = Number(o.intermediateMarksPct);
  const budgetUsdAnnual = Number(o.budgetUsdAnnual);
  const ielts = Number(o.ielts);

  const scaleRaw = o.cgpaScale === "10" ? "10" : "4";
  const cgpaScale = scaleRaw as CgpaScale;

  const consentMarketing = o.consentMarketing === true;

  if (!fullName) return { ok: false, error: "Full name is required." };
  if (!email) return { ok: false, error: "Email is required." };
  const wa = validatePakistaniWhatsApp(whatsappRaw);
  if (!wa.ok) return { ok: false, error: wa.error };
  const whatsapp = wa.normalized;
  if (!countryPreference) {
    return { ok: false, error: "Preferred study destination is required." };
  }
  if (!degree) return { ok: false, error: "Degree is required." };
  if (!intake) return { ok: false, error: "Intake is required." };
  if (!consentMarketing) {
    return { ok: false, error: "Consent is required." };
  }
  const isBachelor = degree.toLowerCase().includes("bachelor");

  if (isBachelor) {
    if (!Number.isFinite(intermediateMarksPct)) {
      return { ok: false, error: "Intermediate marks (%) must be a number." };
    }
    if (intermediateMarksPct < 0 || intermediateMarksPct > 100) {
      return {
        ok: false,
        error: "Intermediate marks (%) must be between 0 and 100.",
      };
    }
  } else {
    if (!Number.isFinite(cgpa)) {
      return { ok: false, error: "CGPA must be a number." };
    }
    const cgpaMax = cgpaScale === "4" ? 4 : 10;
    if (cgpa < 0 || cgpa > cgpaMax) {
      return { ok: false, error: `CGPA must be between 0 and ${cgpaMax}.` };
    }
  }

  if (!Number.isFinite(budgetUsdAnnual)) {
    return { ok: false, error: "Budget must be a number (in USD)." };
  }
  if (!Number.isFinite(ielts)) {
    return { ok: false, error: "IELTS must be a number." };
  }

  // Many students enter local currency or large numbers; keep a wide range,
  // and clarify USD on the UI.
  if (budgetUsdAnnual < 500 || budgetUsdAnnual > 5_000_000) {
    return {
      ok: false,
      error: "Budget looks invalid. Please enter your annual budget in USD (e.g., 15000).",
    };
  }
  if (ielts < 0 || ielts > 9) {
    return { ok: false, error: "IELTS must be between 0 and 9." };
  }

  return {
    ok: true,
    value: {
      fullName,
      email,
      whatsapp,
      ...(isBachelor
        ? { intermediateMarksPct }
        : { cgpa, cgpaScale }),
      budgetUsdAnnual,
      ielts,
      countryPreference,
      degree,
      intake,
      consentMarketing,
    },
  };
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const v = validate(json);
  if (!v.ok) {
    return NextResponse.json({ error: v.error }, { status: 422 });
  }
  const payload = v.value;

  const { analysis: llmAnalysis, provider } = await analyzeWithFreeLlm(payload);

  let analysis: AnalysisResult;
  let analysisSource: AnalysisSource;

  if (llmAnalysis && provider) {
    analysis = llmAnalysis;
    analysisSource = provider;
  } else {
    analysis = buildFallbackAnalysis(payload);
    analysisSource = "fallback";
  }

  const curated = buildReferenceLinksForPreference(payload.countryPreference);
  analysis = {
    ...analysis,
    referenceLinks: mergeReferenceLinks(curated, analysis.referenceLinks),
  };
  analysis = ensureAnalysisExtras(analysis, payload);

  const client = await getMongoClient();
  const db = client.db();

  const doc = {
    ...payload,
    analysis,
    analysisSource,
    consentAt: new Date(),
    createdAt: new Date(),
  };

  const inserted = await db.collection("student_leads").insertOne(doc);

  return NextResponse.json({
    ok: true,
    id: inserted.insertedId.toHexString(),
    analysisSource,
    analysis,
  });
}
