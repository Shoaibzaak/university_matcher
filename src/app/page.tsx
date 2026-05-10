"use client";

import type { AnalysisResult } from "@/lib/types";
import { validatePakistaniWhatsApp } from "@/lib/pak-whatsapp";
import { STUDY_DESTINATION_OPTIONS } from "@/lib/study-destinations";
import { useMemo, useRef, useState } from "react";

const degrees = ["Bachelor", "Master", "PhD", "Diploma / Pathway"];

const intakes = [
  "Fall 2026",
  "Winter/Spring 2027",
  "Fall 2027",
  "Later / Flexible",
];

type FormState = {
  fullName: string;
  email: string;
  whatsapp: string;
  intermediateMarksPct: string;
  cgpa: string;
  cgpaScale: "4" | "10";
  budgetUsdAnnual: string;
  ielts: string;
  countryPreference: string;
  degree: string;
  intake: string;
  consentMarketing: boolean;
};

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const whatsappFieldRef = useRef<HTMLInputElement>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisSource, setAnalysisSource] = useState<string | null>(null);
  const [logoOk, setLogoOk] = useState(true);

  const initial = useMemo<FormState>(
    () => ({
      fullName: "",
      email: "",
      whatsapp: "",
      intermediateMarksPct: "",
      cgpa: "",
      cgpaScale: "4",
      budgetUsdAnnual: "",
      ielts: "",
      countryPreference: "",
      degree: degrees[1],
      intake: intakes[0],
      consentMarketing: false,
    }),
    [],
  );

  const [form, setForm] = useState<FormState>(initial);
  const isBachelor = form.degree === "Bachelor";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setWhatsappError(null);
    setLoading(true);
    setAnalysis(null);
    setAnalysisSource(null);

    const wa = validatePakistaniWhatsApp(form.whatsapp);
    if (!wa.ok) {
      setWhatsappError(wa.error);
      setLoading(false);
      queueMicrotask(() => {
        whatsappFieldRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        whatsappFieldRef.current?.focus();
      });
      return;
    }

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          whatsapp: wa.normalized,
          intermediateMarksPct: Number(form.intermediateMarksPct),
          cgpa: Number(form.cgpa),
          cgpaScale: form.cgpaScale,
          budgetUsdAnnual: Number(form.budgetUsdAnnual),
          ielts: Number(form.ielts),
          countryPreference: form.countryPreference,
          degree: form.degree,
          intake: form.intake,
          consentMarketing: form.consentMarketing,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        analysis?: AnalysisResult;
        analysisSource?: string;
      };

      if (!res.ok || !data.ok || !data.analysis) {
        const msg = data.error || "Something went wrong — please try again.";
        if (
          res.status === 422 &&
          /whatsapp|pakistan|03xx|\+92|mobile|country code/i.test(msg)
        ) {
          setWhatsappError(msg);
          setError(null);
          queueMicrotask(() => {
            whatsappFieldRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
            whatsappFieldRef.current?.focus();
          });
        } else {
          setError(msg);
          setWhatsappError(null);
        }
        return;
      }

      setWhatsappError(null);
      setAnalysis(data.analysis);
      setAnalysisSource(data.analysisSource ?? null);
    } catch {
      setError("Network error — check your connection.");
      setWhatsappError(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-white">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">
              Free · No login
            </p>
            <div className="mt-3 space-y-2 sm:space-y-3">
              <div className="flex flex-row items-center gap-3 sm:gap-4">
                <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200/90 bg-white shadow-md ring-1 ring-zinc-900/5 sm:size-17">
                  {logoOk ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src="/company-logo.jpeg"
                      alt=""
                      width={80}
                      height={80}
                      decoding="async"
                      fetchPriority="high"
                      className="size-11 object-contain sm:size-14"
                      onError={() => setLogoOk(false)}
                    />
                  ) : (
                    <div className="flex size-11 items-center justify-center rounded-full bg-linear-to-br from-sky-700 to-teal-700 text-[10px] font-bold tracking-wide text-white sm:size-14 sm:text-xs">
                      OSC
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase leading-snug tracking-[0.12em] text-sky-900 sm:text-[11px] sm:tracking-[0.16em]">
                    Overseas Study Consultants
                  </p>
                </div>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
                AI University Matcher
              </h1>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600">
              Built for Pakistani students (FSC / Intermediate / university
              transcripts). Get practical pointers on affordable universities,
              scholarships, visa credibility, and PR-oriented destinations —
              including Nordic countries, Japan, and South Korea when you pick
              them.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
            We save your profile (including WhatsApp) so our team can reach you
            about study options. Submitting means you agree to that contact.
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-2 lg:items-start">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">
            Your profile
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Approximate numbers are fine. Budget is in USD — ask your consultant
            if you only know PKR totals today.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">Full name</span>
                <input
                  required
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fullName: e.target.value }))
                  }
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">Email</span>
                <input
                  required
                  type="email"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </label>
            </div>

            <label className="block text-sm">
              <span className="font-medium text-zinc-800">
                WhatsApp (Pakistani mobile)
              </span>
              <input
                ref={whatsappFieldRef}
                required
                placeholder="0300 1234567 or +92 300 1234567"
                inputMode="tel"
                autoComplete="tel"
                aria-invalid={whatsappError ? true : undefined}
                aria-describedby={
                  whatsappError
                    ? "whatsapp-field-error whatsapp-field-hint"
                    : "whatsapp-field-hint"
                }
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none ring-sky-500/30 focus:ring ${
                  whatsappError
                    ? "border-red-500 focus:border-red-500"
                    : "border-zinc-300 focus:border-sky-400"
                }`}
                value={form.whatsapp}
                onChange={(e) => {
                  setWhatsappError(null);
                  setForm((f) => ({ ...f, whatsapp: e.target.value }));
                }}
              />
              {whatsappError ? (
                <p
                  id="whatsapp-field-error"
                  className="mt-1.5 text-xs font-medium text-red-700"
                  role="alert"
                >
                  {whatsappError}
                </p>
              ) : null}
              <span
                id="whatsapp-field-hint"
                className={`mt-1 block text-xs ${whatsappError ? "text-zinc-400" : "text-zinc-500"}`}
              >
                Must be a valid Pakistan mobile (03XX… or +92 3XX…). We store it
                as +92… for your team.
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">
                  Annual study budget (USD)
                </span>
                <input
                  required
                  inputMode="numeric"
                  placeholder="15000"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.budgetUsdAnnual}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, budgetUsdAnnual: e.target.value }))
                  }
                />
                <span className="mt-1 block text-xs text-zinc-500">
                  Annual total in USD (tuition + living). Rough PKR check: PKR ÷
                  current USD rate ≈ USD.
                </span>
              </label>
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">IELTS overall</span>
                <input
                  required
                  inputMode="decimal"
                  step="0.5"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.ielts}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, ielts: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">
                  Preferred study destination
                </span>
                <input
                  required
                  list="study-destination-list"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type to search — e.g., Norway, Japan, South Korea…"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.countryPreference}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      countryPreference: e.target.value,
                    }))
                  }
                />
                <datalist id="study-destination-list">
                  {STUDY_DESTINATION_OPTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <span className="mt-1 block text-xs text-zinc-500">
                  Includes all Nordic countries plus Japan & South Korea — or
                  type any destination name.
                </span>
              </label>
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">Degree</span>
                <select
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.degree}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      degree: e.target.value,
                      // Clear the irrelevant academic field when switching
                      intermediateMarksPct:
                        e.target.value === "Bachelor" ? f.intermediateMarksPct : "",
                      cgpa: e.target.value === "Bachelor" ? "" : f.cgpa,
                    }))
                  }
                >
                  {degrees.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {isBachelor ? (
              <label className="block text-sm">
                <span className="font-medium text-zinc-800">
                  Intermediate marks (%)
                </span>
                <input
                  required
                  inputMode="decimal"
                  placeholder="75"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                  value={form.intermediateMarksPct}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      intermediateMarksPct: e.target.value,
                    }))
                  }
                />
                <span className="mt-1 block text-xs text-zinc-500">
                  Pakistani Federal / Punjab boards (or equivalent): enter your
                  Intermediate % (FSC/HSSC-style).
                </span>
              </label>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block text-sm sm:col-span-1">
                  <span className="font-medium text-zinc-800">CGPA</span>
                  <input
                    required
                    inputMode="decimal"
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                    value={form.cgpa}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, cgpa: e.target.value }))
                    }
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  <span className="font-medium text-zinc-800">CGPA scale</span>
                  <select
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                    value={form.cgpaScale}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        cgpaScale: e.target.value === "10" ? "10" : "4",
                      }))
                    }
                  >
                    <option value="4">Out of 4.0</option>
                    <option value="10">Out of 10.0</option>
                  </select>
                </label>
              </div>
            )}

            <label className="block text-sm">
              <span className="font-medium text-zinc-800">Intake target</span>
              <select
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-sky-500/30 focus:border-sky-400 focus:ring"
                value={form.intake}
                onChange={(e) =>
                  setForm((f) => ({ ...f, intake: e.target.value }))
                }
              >
                {intakes.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-sm">
              <input
                type="checkbox"
                required
                className="mt-1 size-4 rounded border-zinc-400 text-sky-600 focus:ring-sky-500"
                checked={form.consentMarketing}
                onChange={(e) =>
                  setForm((f) => ({ ...f, consentMarketing: e.target.checked }))
                }
              />
              <span className="leading-snug text-zinc-700">
                I agree my details may be stored and used to contact me about
                study visas, universities, and related offers — including via
                WhatsApp.
              </span>
            </label>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Analyzing…" : "Get my university outlook"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-zinc-900">
              Your outlook
            </h2>
            {analysisSource && (
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
                Source:{" "}
                {analysisSource === "grok"
                  ? "Grok (xAI)"
                  : analysisSource === "groq"
                    ? "Groq"
                    : analysisSource === "gemini"
                      ? "Gemini (free tier)"
                      : analysisSource === "huggingface"
                        ? "Hugging Face Inference"
                        : "Built‑in guide"}
              </span>
            )}
          </div>

          {!analysis && (
            <p className="mt-6 text-sm leading-relaxed text-zinc-600">
              Results appear here after you submit — cheap university angles,
              scholarship realism, visa credibility notes, and PR‑friendly
              country context.
            </p>
          )}

          {analysis && (
            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Affordable university angles
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  Each card is a <strong className="font-medium text-zinc-700">planning hint</strong>, not a
                  university offer. “Regional” means smaller cities — often lower rent than
                  capital metros. Fee bands are rough; always confirm the official fee list.
                </p>
                <ul className="mt-3 space-y-3">
                  {analysis.cheapUniversities.map((u, idx) => (
                    <li
                      key={`${u.name}-${idx}`}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm"
                    >
                      <p className="font-semibold text-zinc-900">{u.name}</p>
                      <p className="text-xs text-zinc-600">{u.country}</p>
                      <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                        Typical tuition (planning band)
                      </p>
                      <p className="text-zinc-800">{u.estAnnualTuitionUsd}</p>
                      <p className="mt-1 text-xs text-zinc-600">{u.note}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Scholarship opportunities
                </h3>
                <p className="mt-1 text-xs text-zinc-600">
                  Ideas of what to search for on university sites — not a promise that you will
                  receive a scholarship.
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-800">
                  {analysis.scholarshipOpportunities.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Scholarship outlook (summary)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-800">
                  {analysis.scholarshipOutlook}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Budget fit vs other countries
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-800">
                  {analysis.budgetComparison.headline}
                </p>
                <ul className="mt-3 space-y-3">
                  {analysis.budgetComparison.peers.map((row) => (
                    <li
                      key={row.country}
                      className="rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm"
                    >
                      <p className="font-semibold text-zinc-900">{row.country}</p>
                      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-sky-900">
                        {row.verdict}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                        {row.rationale}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Visa credibility (qualitative)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-800">
                  {analysis.visaSuccessOutlook}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  PR‑friendly destinations (orientation)
                </h3>
                <ul className="mt-3 space-y-3">
                  {analysis.prFriendlyCountries.map((p, idx) => (
                    <li
                      key={`${p.country}-${idx}`}
                      className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950"
                    >
                      <span className="font-semibold">{p.country}</span>
                      <span className="mt-1 block text-emerald-900/90">
                        {p.rationale}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
                {analysis.disclaimer}
              </p>

              {analysis.referenceLinks.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                    Official links for your choices
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600">
                    Based on your destination and typical Pakistani-student
                    steps — open in a new tab and always confirm on the live
                    site.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {analysis.referenceLinks.map((L) => (
                      <li key={L.url}>
                        <a
                          href={L.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950"
                        >
                          {L.label}
                        </a>
                        <span className="mt-0.5 block truncate font-mono text-[11px] text-zinc-500">
                          {L.url}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-8 text-center text-xs text-zinc-500">
        Orientation only — always confirm fees, visas, and immigration rules on
        official websites.
      </footer>
    </div>
  );
}
