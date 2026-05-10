import type {
  AnalysisResult,
  BudgetComparisonPeer,
  StudentPayload,
} from "@/lib/types";

function prefNorm(s: string): string {
  return s.trim().toLowerCase();
}

function prefMentions(pref: string, country: string): boolean {
  const p = prefNorm(pref);
  const c = country.toLowerCase();
  if (p.includes(c)) return true;
  if (c === "united kingdom" && (p.includes("uk") || p.includes("britain")))
    return true;
  if (c === "united states" && (p.includes("usa") || p.includes("u.s")))
    return true;
  if (c === "united arab emirates" && (p.includes("uae") || p.includes("dubai")))
    return true;
  if (
    c === "south korea" &&
    (p.includes("south korea") ||
      (p.includes("korea") && !p.includes("north")))
  )
    return true;
  return false;
}

function defaultScholarshipBullets(payload: StudentPayload): string[] {
  const isBachelor = payload.degree.toLowerCase().includes("bachelor");
  const marks =
    typeof payload.intermediateMarksPct === "number"
      ? payload.intermediateMarksPct
      : null;
  const cgpa =
    typeof payload.cgpa === "number" && typeof payload.cgpaScale === "string"
      ? payload.cgpaScale === "4"
        ? (payload.cgpa / 4) * 100
        : (payload.cgpa / 10) * 100
      : null;
  const strong = marks != null ? marks >= 85 : cgpa != null && cgpa >= 75;

  const bullets: string[] = [
    "University-specific international merit awards (check each programme’s “fees & funding” page).",
    "Early-bird or regional-campus scholarships where universities publish fixed deadlines.",
    "External schemes (commonwealth-style, corporate, foundation) — eligibility varies by country and field.",
  ];
  if (isBachelor) {
    bullets.push(
      "For Bachelor routes from Pakistan: keep Intermediate transcripts + board certificates consistent with what you upload to the university.",
    );
  } else {
    bullets.push(
      "For graduate study: emphasise supervisor-aligned research fit and any RA/TA possibilities mentioned on department sites.",
    );
  }
  if (strong) {
    bullets.unshift(
      "With a stronger academic profile, target programmes that list explicit international scholarship bands (not “scholarship possible” only).",
    );
  }
  if (payload.ielts >= 7) {
    bullets.push(
      "Strong IELTS unlocks more competitive scholarship pools — retesting can be worth it if one module is weak.",
    );
  }
  return bullets.slice(0, 8);
}

function peerVerdict(
  pref: string,
  peer: string,
  budgetUsd: number,
): { verdict: string; rationale: string } {
  const tight = budgetUsd < 14000;
  const mid = budgetUsd >= 14000 && budgetUsd < 28000;

  if (peer === "Malaysia") {
    return {
      verdict: tight
        ? "Often easier on a tight total budget"
        : "Often similar or better total cost of study",
      rationale:
        "Tuition and living bands are frequently lower than Western hubs; good option if you want more budget headroom while building a profile.",
    };
  }
  if (peer === "Germany") {
    return {
      verdict: tight
        ? "Can be strong value (watch living proof rules)"
        : "Competitive value if you accept language/pathway realities",
      rationale:
        "Low headline tuition is common, but blocked-account style proof of living funds matters — compare total cashflow, not tuition alone.",
    };
  }
  if (peer === "Canada") {
    return {
      verdict: mid ? "Popular but total cost can climb fast" : "Often premium total cost",
      rationale:
        "Strong post-study pathways, but rent in major cities plus international tuition can exceed what the same USD buys in several Asian destinations.",
    };
  }
  if (peer === "United Kingdom") {
    return {
      verdict: "Often tougher on the same USD (especially with London living)",
      rationale:
        "One-year Masters can save time, but tuition + living in GBP can compress budget faster than multi-year cheaper hubs.",
    };
  }
  if (peer === "Australia") {
    return {
      verdict: mid ? "Similar to premium Western bands" : "Often premium vs many Asian options",
      rationale:
        "Tuition plus living in AUD is frequently high — regional cities help, but still compare total cashflow carefully.",
    };
  }
  if (peer === "Japan" || peer === "South Korea") {
    return {
      verdict: prefMentions(pref, peer)
        ? "Your chosen market — depends on city & English vs Korean pathway"
        : "Can be similar or better in tuition, language prep adds hidden cost",
      rationale:
        "Science/engineering English programmes exist, but many students still budget for language school or longer pathways.",
    };
  }
  if (peer === "United Arab Emirates") {
    return {
      verdict: mid ? "Variable — can be similar total" : "Can be premium depending on city",
      rationale:
        "Some institutions bundle fees; living costs swing between emirates — compare rent + transport honestly.",
    };
  }
  return {
    verdict: "Depends on city, course, and living choices",
    rationale:
      "Use the same USD annual budget figure and compare published fee bands plus realistic rent for each city you would actually live in.",
  };
}

function pickPeers(pref: string): string[] {
  const pool = [
    "Malaysia",
    "Germany",
    "Canada",
    "United Kingdom",
    "Australia",
    "Japan",
    "South Korea",
    "United Arab Emirates",
  ];
  return pool.filter((c) => !prefMentions(pref, c)).slice(0, 3);
}

function defaultBudgetComparison(
  payload: StudentPayload,
): AnalysisResult["budgetComparison"] {
  const pref = payload.countryPreference.trim() || "your chosen destination";
  const b = payload.budgetUsdAnnual;
  const peers = pickPeers(pref).map(
    (country): BudgetComparisonPeer => ({
      country,
      ...peerVerdict(pref, country, b),
    }),
  );

  let headline = `For about $${b.toLocaleString("en-US")}/year (tuition + living, rough orientation), compare your first choice (${pref}) with realistic alternatives below.`;
  if (b < 14000) {
    headline +=
      " At this budget level, total living cost and proof of funds usually matter as much as headline tuition.";
  } else if (b < 28000) {
    headline +=
      " At this mid-range budget, you can mix one aspirational country with one lower-cost hub in parallel applications.";
  } else {
    headline +=
      " With a higher budget, you can prioritise ranking and city more — but still model rent and visa financial rules per country.";
  }

  return { headline, peers };
}

/** Ensure new analysis fields exist (older LLM JSON or partial parses). */
export function ensureAnalysisExtras(
  analysis: AnalysisResult,
  payload: StudentPayload,
): AnalysisResult {
  let scholarshipOpportunities = analysis.scholarshipOpportunities;
  if (!Array.isArray(scholarshipOpportunities) || scholarshipOpportunities.length === 0) {
    scholarshipOpportunities = defaultScholarshipBullets(payload);
  } else {
    scholarshipOpportunities = scholarshipOpportunities
      .filter((x) => typeof x === "string" && x.trim().length > 0)
      .map((x) => x.trim().slice(0, 500))
      .slice(0, 10);
  }

  let budgetComparison = analysis.budgetComparison;
  if (
    !budgetComparison ||
    typeof budgetComparison.headline !== "string" ||
    !Array.isArray(budgetComparison.peers) ||
    budgetComparison.peers.length === 0
  ) {
    budgetComparison = defaultBudgetComparison(payload);
  } else {
    const peers = budgetComparison.peers
      .filter(
        (r) =>
          r &&
          typeof r.country === "string" &&
          typeof r.verdict === "string" &&
          typeof r.rationale === "string",
      )
      .map((r) => ({
        country: r.country.trim().slice(0, 80),
        verdict: r.verdict.trim().slice(0, 120),
        rationale: r.rationale.trim().slice(0, 500),
      }))
      .slice(0, 5);
    let headline = budgetComparison.headline.trim().slice(0, 900);
    if (!headline) {
      headline = defaultBudgetComparison(payload).headline;
    }
    budgetComparison = {
      headline,
      peers: peers.length > 0 ? peers : defaultBudgetComparison(payload).peers,
    };
  }

  return {
    ...analysis,
    scholarshipOpportunities,
    budgetComparison,
  };
}
