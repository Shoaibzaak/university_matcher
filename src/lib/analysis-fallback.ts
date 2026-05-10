import { ensureAnalysisExtras } from "@/lib/analysis-extras";
import type { AnalysisResult, StudentPayload } from "@/lib/types";

function normalizedAcademic(payload: StudentPayload): number {
  if (typeof payload.intermediateMarksPct === "number") {
    return Math.min(Math.max(payload.intermediateMarksPct / 100, 0), 1);
  }
  const v = typeof payload.cgpa === "number" ? payload.cgpa : 0;
  const scale = payload.cgpaScale === "10" ? 10 : 4;
  return Math.min(Math.max(v / scale, 0), 1);
}

export function buildFallbackAnalysis(payload: StudentPayload): AnalysisResult {
  const score = normalizedAcademic(payload);
  const ieltsStrong = payload.ielts >= 7;
  const ieltsOk = payload.ielts >= 6.5;

  let scholarshipOutlook =
    score >= 0.85 && ieltsStrong
      ? "Strong Pakistani-applicant profile for merit scholarships and graduate assistantships — prioritize programmes that publish funding timelines early."
      : score >= 0.7 && ieltsOk
        ? "Good realistic chances for partial merit awards and smaller-institution scholarships — widen applications beyond headline-ranked universities."
        : "Scholarships are possible but more competitive — highlight transcripts consistency (especially Intermediate alignment if Bachelor-bound), essays, and work/volunteer proof.";

  scholarshipOutlook +=
    " Always verify requirements on each university website; this tool gives orientation only.";

  const budget = payload.budgetUsdAnnual;
  const pref = payload.countryPreference.trim();

  let visaSuccessOutlook =
    "Visa outcomes depend on genuine study intent, finances, and documents — not algorithms.";
  visaSuccessOutlook +=
    " For Pakistani applicants, embassies typically scrutinise proof of funds and sponsor clarity — align bank documentation with what your counsellor recommends.";
  if (ieltsOk && budget >= 22000) {
    visaSuccessOutlook +=
      " With solid English proof and credible funding, many study destinations process straightforwardly when the program and finances align.";
  } else if (!ieltsOk) {
    visaSuccessOutlook +=
      " English scores below common programme thresholds can weaken visa credibility — plan a retest or pathway programs.";
  } else if (budget < 14000) {
    visaSuccessOutlook +=
      " Lower budgets need very tight proof of funds and realistic living-cost planning per destination.";
  }

  const cheapUniversities: AnalysisResult["cheapUniversities"] = [];

  const pushIf = (countryMatch: string, rows: typeof cheapUniversities) => {
    if (pref.toLowerCase().includes(countryMatch.toLowerCase())) {
      cheapUniversities.push(...rows);
    }
  };

  pushIf("canada", [
    {
      name: "Memorial University of Newfoundland",
      country: "Canada",
      estAnnualTuitionUsd: "~9k–16k (varies by program)",
      note: "Often cited as lower tuition vs larger metros; check Atlantic living costs.",
    },
    {
      name: "University of Manitoba",
      country: "Canada",
      estAnnualTuitionUsd: "~17k–22k typical international band",
      note: "Compare Winnipeg living costs vs Toronto/Vancouver.",
    },
  ]);

  pushIf("germany", [
    {
      name: "Public universities (state-funded)",
      country: "Germany",
      estAnnualTuitionUsd: "~0–3k admin/semester contribution (program dependent)",
      note: "Proof of funds (blocked account) matters more than headline tuition.",
    },
  ]);

  pushIf("malaysia", [
    {
      name: "Public research universities (e.g., UM, UKM bands)",
      country: "Malaysia",
      estAnnualTuitionUsd: "~4k–9k typical bands",
      note: "Often lower total cost of living vs Western hubs.",
    },
  ]);

  const ukRows: AnalysisResult["cheapUniversities"] = [
    {
      name: "Post-92 universities / campus universities outside London",
      country: "United Kingdom",
      estAnnualTuitionUsd: "~16k–22k tuition bands (course dependent)",
      note: "London living costs dominate budgets — compare regional cities.",
    },
  ];
  pushIf("uk", ukRows);
  pushIf("united kingdom", ukRows);
  pushIf("britain", ukRows);

  const uaeRows: AnalysisResult["cheapUniversities"] = [
    {
      name: "Universities in Sharjah / Abu Dhabi vs Dubai premium rents",
      country: "United Arab Emirates",
      estAnnualTuitionUsd: "~14k–35k typical bands (highly variable)",
      note: "Living costs swing by city; Pakistani applicants should verify attestation and finance paperwork early.",
    },
  ];
  pushIf("emirates", uaeRows);
  pushIf("uae", uaeRows);

  const usRows: AnalysisResult["cheapUniversities"] = [
    {
      name: "Regional public universities (non-flagship)",
      country: "United States",
      estAnnualTuitionUsd: "~18k–28k common bands",
      note: "Midwest/South campuses often lower total cost vs coastal metros.",
    },
  ];
  pushIf("usa", usRows);
  pushIf("united states", usRows);

  pushIf("japan", [
    {
      name: "Regional public universities / colleges outside Tokyo cores",
      country: "Japan",
      estAnnualTuitionUsd: "~7k–18k typical bands (program dependent)",
      note: "Japanese language pathways often matter — confirm English-taught programs vs foundation routes.",
    },
  ]);

  pushIf("korea", [
    {
      name: "National universities outside Seoul premium clusters",
      country: "South Korea",
      estAnnualTuitionUsd: "~6k–14k typical bands",
      note: "Living costs vary by city; many programs require Korean study plans — verify English offerings.",
    },
  ]);

  pushIf("norway", [
    {
      name: "Public universities (many programmes low/no tuition for internationals)",
      country: "Norway",
      estAnnualTuitionUsd: "~0–15k (policy/program dependent — verify current rules)",
      note: "Proof of living funds is critical; Arctic/regional cities can reduce rent.",
    },
  ]);

  pushIf("sweden", [
    {
      name: "Universities outside Stockholm/Gothenburg cores",
      country: "Sweden",
      estAnnualTuitionUsd: "~10k–22k typical tuition bands",
      note: "Living costs matter — compare smaller cities and scholarship portals.",
    },
  ]);

  pushIf("denmark", [
    {
      name: "Universities outside Copenhagen premium rents",
      country: "Denmark",
      estAnnualTuitionUsd: "~10k–20k typical bands",
      note: "Blocked-account style proof of funds expectations — verify embassy checklist.",
    },
  ]);

  pushIf("finland", [
    {
      name: "Universities outside Helsinki core",
      country: "Finland",
      estAnnualTuitionUsd: "~9k–18k typical bands",
      note: "English programmes exist but seats can be competitive — early applications help.",
    },
  ]);

  pushIf("iceland", [
    {
      name: "Icelandic universities (smaller market)",
      country: "Iceland",
      estAnnualTuitionUsd: "~8k–18k typical bands",
      note: "Small country — fewer programmes; housing costs can bite.",
    },
  ]);

  pushIf("australia", [
    {
      name: "Regional campuses (outside Sydney/Melbourne cores)",
      country: "Australia",
      estAnnualTuitionUsd: "~22k–35k tuition bands",
      note: "Living costs drive affordability — regional cities can reduce rent.",
    },
  ]);

  if (cheapUniversities.length === 0) {
    cheapUniversities.push(
      {
        name: "Public universities in lower cost-of-living cities",
        country: pref || "Your preference",
        estAnnualTuitionUsd: "Highly variable",
        note: "Pick 8–12 targets mixing aspirational and affordable; verify fees on official sites.",
      },
      {
        name: "Smaller institutions with explicit international scholarships",
        country: "Global",
        estAnnualTuitionUsd: "Variable",
        note: "Sometimes better net cost than famous brands with tiny aid budgets.",
      },
    );
  }

  const prFriendlyCountries: AnalysisResult["prFriendlyCountries"] = [
    {
      country: "Canada",
      rationale:
        "Study→PGWP routes exist; PR is points-driven — outcomes vary by program, province, and work experience.",
    },
    {
      country: "Australia",
      rationale:
        "Graduate visas bridge to skilled migration lists — eligibility shifts with occupation lists.",
    },
    {
      country: "Germany",
      rationale:
        "EU Blue Card / skilled pathways after graduation — language and employer demand matter.",
    },
    {
      country: "United Kingdom",
      rationale:
        "Graduate Route exists; long-term settlement generally slower vs CAN/AUS for many profiles.",
    },
    {
      country: "Sweden / Nordic EU routes",
      rationale:
        "Work permits after study exist but rules tighten periodically — language and employer sponsorship matter.",
    },
    {
      country: "Japan",
      rationale:
        "Long-term residence typically hinges on skilled employment pathways — study alone rarely guarantees PR.",
    },
    {
      country: "South Korea",
      rationale:
        "Post-study employment visas exist but competitive — Korean proficiency often becomes decisive.",
    },
  ];

  const base: AnalysisResult = {
    cheapUniversities: cheapUniversities.slice(0, 5),
    scholarshipOpportunities: [],
    scholarshipOutlook,
    visaSuccessOutlook,
    prFriendlyCountries,
    budgetComparison: { headline: "", peers: [] },
    disclaimer:
      "Educational guidance only — not legal advice. Pakistani applicants should confirm every requirement with official embassy portals and university admissions; policies change frequently.",
    referenceLinks: [],
  };

  return ensureAnalysisExtras(base, payload);
}
