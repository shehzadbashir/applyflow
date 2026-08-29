import type { Job, Profile } from "./types";
import type { JobMatch } from "./match";

export type Tone = "professional" | "conversational" | "concise";

const OPENERS: Record<Tone, string> = {
  professional:
    "I am writing to formally express my strong interest in the {title} role at {company}. With a background spanning {fields}, I believe I can contribute from day one.",
  conversational:
    "I came across the {title} opening at {company} and it genuinely stood out to me — it lines up almost exactly with the work I have been doing for the past {x} years.",
  concise:
    "I would like to apply for the {title} position at {company}. Here is the short version of why I am a strong fit.",
};

const CLOSERS: Record<Tone, string> = {
  professional:
    "I would welcome the opportunity to discuss how my experience aligns with your team's priorities. Thank you for your time and consideration.",
  conversational:
    "I would love to walk you through how I approach {topSkill} and what that could look like on your team. Thanks for reading this far — I look forward to speaking.",
  concise:
    "I welcome an interview to discuss how I can contribute. Thank you for your consideration.",
};

const BULLET_VERBS = [
  "Delivered measurable improvements in",
  "Owned and streamlined",
  "Built strong working relationships around",
  "Consistently applied",
  "Cut operating friction through",
  "Maintained high standards in",
];

function pluralYears(value: number): string {
  return value === 1 ? "year" : "years";
}

export function buildHighlights(
  job: Job,
  profile: Profile,
  match: JobMatch
): string[] {
  const picks = [
    ...match.matched,
    ...match.descHits.filter((h) => !match.matched.includes(h)),
  ].slice(0, 4);

  const today = new Date();
  const years =
    Math.round(
      ((today.getTime() - Date.UTC(2015, 0, 1)) / (365.25 * 24 * 60 * 60 * 1000)) *
        10
    ) / 10;

  const items = picks.map((skill, i) => {
    const verb = BULLET_VERBS[i % BULLET_VERBS.length];
    return `${verb} ${skill}, most recently across ${profile.experience[0].role}(${profile.experience[0].years}).`;
  });

  const base = `${profile.experience[0].role} with ${pluralYears(Math.round(years))} of hands-on experience in ${match.matched.slice(0, 3).join(", ") || "operations and finance"}.`;
  return [base, ...items].slice(0, 5);
}

export function buildCoverLetter(
  job: Job,
  profile: Profile,
  match: JobMatch,
  tone: Tone
): string {
  const firstName = profile.name.split(" ")[0];
  const fields = profile.skills.slice(0, 3).join(", ");
  const topSkill = match.matched[0] ?? "operations and finance";
  const experienceYears = profile.experience.length
    ? profile.experience[0].years
    : "recent roles";

  const matchedBullets = (match.matched.length ? match.matched : ["delivering consistent outcomes"])
    .slice(0, 3)
    .map((s) => `• ${s.charAt(0).toUpperCase() + s.slice(1)}: proven, hands-on skill from ${experienceYears}.`)
    .join("\n");

  const opener = OPENERS[tone]
    .replaceAll("{title}", job.title)
    .replaceAll("{company}", job.company)
    .replaceAll("{fields}", fields)
    .replaceAll("{x}", "eight");

  const closer = CLOSERS[tone].replaceAll("{topSkill}", topSkill);

  let body: string;
  if (tone === "concise") {
    body = `My background: ${profile.summary} My strongest matches for this role are:\n${matchedBullets}\n\n`;
  } else {
    body = `${profile.summary}\n\nFor this role specifically, my strongest matches are:\n${matchedBullets}\n\n`;
  }

  return `${opener}\n\n${body}${closer}\n\n${firstName}'s application prepared in ApplyFlow — reviewed by ${firstName} before submission.`;
}