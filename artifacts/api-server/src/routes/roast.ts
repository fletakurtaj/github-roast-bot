import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import { fetchGitHubProfile, GitHubNotFoundError, GitHubRateLimitError } from "../lib/github";
import { generateRoast, type RoastStyle } from "../lib/gemini";

const router: IRouter = Router();

const VALID_STYLES: RoastStyle[] = ["default", "corporate", "pirate", "haiku", "shakespearean"];

const roastLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests",
    message: "You're roasting too fast. Please wait a minute before trying again.",
  },
});

router.post("/roast", roastLimiter, async (req, res): Promise<void> => {
  const { username, style } = req.body as { username?: unknown; style?: unknown };

  // --- Validate username ---
  if (!username || typeof username !== "string" || username.trim() === "") {
    res.status(400).json({ error: "username is required" });
    return;
  }

  const cleanUsername = username.trim().replace(/^@/, "");

  // Basic GitHub username format check
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(cleanUsername)) {
    res.status(400).json({ error: "Invalid GitHub username format" });
    return;
  }

  // --- Validate style ---
  const roastStyle: RoastStyle =
    typeof style === "string" && VALID_STYLES.includes(style as RoastStyle)
      ? (style as RoastStyle)
      : "default";

  req.log.info({ username: cleanUsername, style: roastStyle }, "Roast request received");

  // --- Fetch GitHub profile ---
  let profile;
  try {
    profile = await fetchGitHubProfile(cleanUsername);
  } catch (err) {
    if (err instanceof GitHubNotFoundError) {
      res.status(404).json({
        error: "GitHub user not found",
        message: `No GitHub user with username "${cleanUsername}" exists.`,
      });
      return;
    }
    if (err instanceof GitHubRateLimitError) {
      res.status(429).json({
        error: "GitHub rate limit exceeded",
        message: "Too many requests to the GitHub API. Please try again in a few minutes.",
      });
      return;
    }
    req.log.error({ err }, "Unexpected GitHub API error");
    res.status(502).json({
      error: "GitHub API error",
      message: "Failed to fetch GitHub profile. Please try again.",
    });
    return;
  }

  // --- Generate roast ---
  let roast: string;
  try {
    roast = await generateRoast(profile, roastStyle);
  } catch (err) {
    req.log.error({ err }, "LLM generation error");
    res.status(502).json({
      error: "Roast generation failed",
      message: "The LLM failed to generate a roast. Please try again.",
    });
    return;
  }

  res.json({
    roast,
    username: cleanUsername,
    displayName: profile.user.name ?? cleanUsername,
    repoCount: profile.user.public_repos,
    style: roastStyle,
  });
});

export default router;
