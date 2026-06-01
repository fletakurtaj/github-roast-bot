import { GoogleGenAI } from "@google/genai";
import { logger } from "./logger";
import type { GitHubProfile } from "./github";

export type RoastStyle = "default" | "corporate" | "pirate" | "haiku" | "shakespearean";

const STYLE_INSTRUCTIONS: Record<RoastStyle, string> = {
  default:
    "Write a savage but funny roast in a casual, internet-humor tone. Be witty and cutting.",
  corporate:
    "Write the roast entirely in dry corporate speak — performance reviews, OKRs, synergies, action items. Make it absurdly formal yet devastating.",
  pirate:
    "Write the roast as a swashbuckling pirate would deliver it — 'Arrr', nautical metaphors, plundering references, all of it.",
  haiku:
    "Roast this developer using only haikus (5-7-5 syllables each). Write 4-5 haikus. Each one should be a distinct, cutting observation.",
  shakespearean:
    "Write the roast in Shakespearean English — thee, thou, forsooth, wherefore, etc. Make it dramatic and theatrical.",
};

function buildPrompt(profile: GitHubProfile, style: RoastStyle): string {
  const { user, repos } = profile;

  const languages = [
    ...new Set(repos.map((r) => r.language).filter(Boolean)),
  ].slice(0, 8);

  const topRepos = repos.slice(0, 5).map((r) => {
    const stars = r.stargazers_count > 0 ? ` (⭐ ${r.stargazers_count})` : "";
    const lang = r.language ? ` [${r.language}]` : "";
    const desc = r.description ? ` — "${r.description}"` : "";
    return `  • ${r.name}${lang}${stars}${desc}`;
  });

  const accountAge = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365),
  );

  const profileSummary = [
    `Username: ${user.login}`,
    user.name ? `Name: ${user.name}` : null,
    user.bio ? `Bio: "${user.bio}"` : "Bio: (none)",
    `Public repos: ${user.public_repos}`,
    `Followers: ${user.followers}`,
    `Account age: ~${accountAge} years`,
    languages.length > 0 ? `Languages used: ${languages.join(", ")}` : "Languages: none detected",
    topRepos.length > 0
      ? `Top repos:\n${topRepos.join("\n")}`
      : "Top repos: none",
  ]
    .filter(Boolean)
    .join("\n");

  const styleInstruction = STYLE_INSTRUCTIONS[style];

  return `You are a brutal but good-natured roast comedian at a developer roast night.

${styleInstruction}

Here is the developer's GitHub profile data:

${profileSummary}

Rules:
- Keep it under 200 words.
- Base every joke on the actual data above — no generic filler.
- Be funny, not mean-spirited. The goal is laughs, not cruelty.
- Do NOT include any preamble like "Sure, here's a roast" — just deliver the roast directly.`;
}

export async function generateRoast(
  profile: GitHubProfile,
  style: RoastStyle = "default",
): Promise<string> {
  const apiKey = process.env["LLM_API_KEY"];
  if (!apiKey) {
    throw new Error("LLM_API_KEY environment variable is not set");
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(profile, style);

  logger.debug({ username: profile.user.login, style }, "Generating roast with Gemini");

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  logger.debug({ username: profile.user.login }, "Roast generated successfully");
  return text.trim();
}
