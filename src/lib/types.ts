export type CgpaScale = "4" | "10";

export type StudentPayload = {
  fullName: string;
  email: string;
  whatsapp: string;
  // For Bachelor applicants we capture intermediate marks instead of CGPA.
  intermediateMarksPct?: number;
  cgpa?: number;
  cgpaScale?: CgpaScale;
  budgetUsdAnnual: number;
  ielts: number;
  countryPreference: string;
  degree: string;
  intake: string;
  consentMarketing: boolean;
};

export type UniversitySuggestion = {
  name: string;
  country: string;
  estAnnualTuitionUsd: string;
  note: string;
};

export type PrCountryNote = {
  country: string;
  rationale: string;
};

/** How another country typically stacks up for the same student budget vs their first choice. */
export type BudgetComparisonPeer = {
  country: string;
  verdict: string;
  rationale: string;
};

/** Official or authoritative URLs tied to the student’s destination / journey. */
export type ReferenceLink = {
  label: string;
  url: string;
};

export type AnalysisResult = {
  cheapUniversities: UniversitySuggestion[];
  /** Short bullet list of concrete scholarship angles (programmes, intakes, document edges). */
  scholarshipOpportunities: string[];
  scholarshipOutlook: string;
  visaSuccessOutlook: string;
  prFriendlyCountries: PrCountryNote[];
  /** Plain-language: is your chosen country a “good budget fit” vs a few realistic alternatives? */
  budgetComparison: {
    headline: string;
    peers: BudgetComparisonPeer[];
  };
  disclaimer: string;
  referenceLinks: ReferenceLink[];
};

export type AnalysisSource =
  | "grok"
  | "groq"
  | "gemini"
  | "huggingface"
  | "fallback";

export type StoredLead = StudentPayload & {
  analysis: AnalysisResult;
  analysisSource: AnalysisSource;
  consentAt: Date;
  createdAt: Date;
};
