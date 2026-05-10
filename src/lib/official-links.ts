import type { ReferenceLink } from "@/lib/types";

type Matcher = { test: (s: string) => boolean; links: ReferenceLink[] };

const matchers: Matcher[] = [
  {
    test: (s) => /\bcanada\b/i.test(s),
    links: [
      {
        label: "Canada — Study permit (IRCC)",
        url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html",
      },
      {
        label: "EduCanada — Study in Canada",
        url: "https://www.educanada.ca/",
      },
    ],
  },
  {
    test: (s) =>
      /\b(united kingdom|britain|england|scotland|wales|northern ireland|uk)\b/i.test(
        s,
      ),
    links: [
      {
        label: "UK — Student visa (gov.uk)",
        url: "https://www.gov.uk/student-visa",
      },
      {
        label: "UCAS — Find courses",
        url: "https://www.ucas.com/",
      },
    ],
  },
  {
    test: (s) => /\b(united states|usa|u\.s\.)\b/i.test(s),
    links: [
      {
        label: "U.S. — Study & exchange (DHS)",
        url: "https://studyinthestates.dhs.gov/",
      },
      {
        label: "EducationUSA",
        url: "https://educationusa.state.gov/",
      },
    ],
  },
  {
    test: (s) => /\baustralia\b/i.test(s),
    links: [
      {
        label: "Australia — Student visa (Subclass 500)",
        url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500",
      },
      {
        label: "Study Australia",
        url: "https://www.studyAustralia.gov.au/",
      },
    ],
  },
  {
    test: (s) => /\bgermany\b/i.test(s),
    links: [
      {
        label: "DAAD — Study in Germany",
        url: "https://www.daad.de/en/study-and-research-in-germany/",
      },
      {
        label: "Make it in Germany — Visa & residence",
        url: "https://www.make-it-in-germany.com/en/visa-residence/",
      },
    ],
  },
  {
    test: (s) => /\bnetherlands\b/i.test(s),
    links: [
      {
        label: "Study in Holland",
        url: "https://www.studyinholland.nl/",
      },
      {
        label: "IND — Residence permits (study)",
        url: "https://ind.nl/en/residence-permits/study",
      },
    ],
  },
  {
    test: (s) => /\bfrance\b/i.test(s),
    links: [
      {
        label: "Campus France",
        url: "https://www.campusfrance.org/en",
      },
    ],
  },
  {
    test: (s) => /\bitaly\b/i.test(s),
    links: [
      {
        label: "Study in Italy",
        url: "https://www.studyinitaly.esteri.it/",
      },
    ],
  },
  {
    test: (s) => /\bspain\b/i.test(s),
    links: [
      {
        label: "Study in Spain",
        url: "https://www.studyinspain.info/en/",
      },
    ],
  },
  {
    test: (s) => /\b(norway|sweden|denmark|finland|iceland)\b/i.test(s),
    links: [
      {
        label: "Study in Norway",
        url: "https://www.studyinnorway.no/",
      },
      {
        label: "Study in Sweden",
        url: "https://studyinsweden.se/",
      },
      {
        label: "Study in Denmark",
        url: "https://studyindenmark.dk/",
      },
      {
        label: "Study in Finland",
        url: "https://www.studyinfinland.fi/",
      },
      {
        label: "Study in Iceland",
        url: "https://www.studyiniceland.is/",
      },
    ],
  },
  {
    test: (s) => /\bjapan\b/i.test(s),
    links: [
      {
        label: "Study in Japan (JASSO)",
        url: "https://www.studyinjapan.go.jp/en/",
      },
    ],
  },
  {
    test: (s) => /\b(south korea|korea)\b/i.test(s),
    links: [
      {
        label: "Study in Korea",
        url: "https://www.studyinkorea.go.kr/",
      },
    ],
  },
  {
    test: (s) =>
      /\b(uae|united arab emirates|dubai|abu dhabi|sharjah)\b/i.test(s),
    links: [
      {
        label: "UAE — Federal identity & citizenship (ICP)",
        url: "https://icp.gov.ae/",
      },
    ],
  },
  {
    test: (s) => /\bmalaysia\b/i.test(s),
    links: [
      {
        label: "Education Malaysia Global Services (EMGS)",
        url: "https://educationmalaysia.gov.my/",
      },
    ],
  },
  {
    test: (s) => /\bturkey\b/i.test(s),
    links: [
      {
        label: "Study in Turkey",
        url: "https://www.studyinturkey.gov/",
      },
    ],
  },
  {
    test: (s) => /\bnew zealand\b/i.test(s),
    links: [
      {
        label: "New Zealand — Student visa",
        url: "https://www.immigration.govt.nz/new-zealand-visas/apply-for-a-visa/about-visa/student-visa",
      },
      {
        label: "NauMai NZ — Study",
        url: "https://www.studywithnewzealand.govt.nz/",
      },
    ],
  },
  {
    test: (s) => /\b(poland|czech|hungary|romania|bulgaria|slovakia|slovenia|croatia|estonia|latvia|lithuania|austria|belgium|portugal|greece|ireland|luxembourg|malta|cyprus)\b/i.test(
      s,
    ),
    links: [
      {
        label: "Your Europe — Study & training abroad",
        url: "https://europa.eu/youreurope/citizens/education/study-abroad/index_en.htm",
      },
    ],
  },
  {
    test: (s) => /\bsingapore\b/i.test(s),
    links: [
      {
        label: "Singapore — Studying in Singapore (MOE)",
        url: "https://www.moe.gov.sg/international-students",
      },
    ],
  },
  {
    test: (s) => /\bchina\b/i.test(s),
    links: [
      {
        label: "China — Study in China (Campus China)",
        url: "https://www.campuschina.org/en/",
      },
    ],
  },
  {
    test: (s) => /\bthailand\b/i.test(s),
    links: [
      {
        label: "Thailand — Ministry of Education (English)",
        url: "https://en.moe.go.th/",
      },
    ],
  },
  {
    test: (s) => /\bqatar\b/i.test(s),
    links: [
      {
        label: "Qatar — Ministry of Education & Higher Education",
        url: "https://www.edu.gov.qa/en",
      },
    ],
  },
  {
    test: (s) => /\bsaudi\b/i.test(s),
    links: [
      {
        label: "Saudi Arabia — Ministry of Education",
        url: "https://www.moe.gov.sa/en/default.aspx",
      },
    ],
  },
  {
    test: (s) => /\bbahrain\b/i.test(s),
    links: [
      {
        label: "Bahrain — National Authority for Qualifications & Quality",
        url: "https://www.nqa.gov.bh/en/",
      },
    ],
  },
  {
    test: (s) => /\boman\b/i.test(s),
    links: [
      {
        label: "Oman — Ministry of Higher Education, Research & Innovation",
        url: "https://www.mohe.gov.om/",
      },
    ],
  },
  {
    test: (s) => /\begypt\b/i.test(s),
    links: [
      {
        label: "Egypt — Ministry of Higher Education & Scientific Research",
        url: "https://mohesr.gov.eg/en/",
      },
    ],
  },
];

/** Curated official / authoritative links keyed off the student's destination text. */
export function buildReferenceLinksForPreference(
  countryPreference: string,
): ReferenceLink[] {
  const s = countryPreference.trim();
  if (!s) return [];

  const out: ReferenceLink[] = [];
  const seen = new Set<string>();

  for (const { test, links } of matchers) {
    if (!test(s)) continue;
    for (const L of links) {
      const u = L.url.trim();
      if (seen.has(u)) continue;
      seen.add(u);
      out.push(L);
    }
  }

  // Always useful for Pakistani applicants (general orientation)
  const global: ReferenceLink[] = [
    {
      label: "HEC Pakistan — Higher Education Commission",
      url: "https://www.hec.gov.pk/",
    },
    {
      label: "IELTS — Official test information",
      url: "https://www.ielts.org/",
    },
  ];
  for (const L of global) {
    if (!seen.has(L.url)) {
      seen.add(L.url);
      out.push(L);
    }
  }

  return out.slice(0, 14);
}

export function isAllowedReferenceUrl(url: string): boolean {
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function mergeReferenceLinks(
  curated: ReferenceLink[],
  fromModel: ReferenceLink[] | undefined,
): ReferenceLink[] {
  const seen = new Set<string>();
  const merged: ReferenceLink[] = [];

  for (const L of curated) {
    if (!isAllowedReferenceUrl(L.url)) continue;
    const u = L.url.trim();
    if (seen.has(u)) continue;
    seen.add(u);
    merged.push({ label: L.label.trim().slice(0, 120), url: u });
  }

  if (fromModel) {
    for (const L of fromModel) {
      if (!L || typeof L.label !== "string" || typeof L.url !== "string")
        continue;
      const u = L.url.trim();
      if (!isAllowedReferenceUrl(u)) continue;
      if (seen.has(u)) continue;
      seen.add(u);
      merged.push({ label: L.label.trim().slice(0, 120), url: u });
    }
  }

  return merged.slice(0, 16);
}
