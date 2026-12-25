import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";
import { checkSharedRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";

const HOUR_MS = 60 * 60 * 1000;
const PER_VISITOR_HOURLY_LIMIT = 3;
const SITE_DAILY_LIMIT = 20;

// Both addresses are also pinned on the EMAIL binding in wrangler.jsonc.
const TO = "mikhailbuilds@gmail.com";
const FROM = "contact@masjidly.com";
/** Cloudflare's published always-pass secret. Used outside production only. */
const TEST_SECRET = "1x0000000000000000000000000000000AA";

const contactSubmission = z.object({
  type: z.literal("contact").optional(),
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(5000),
  "cf-turnstile-response": z.string().min(1).max(2048),
});

const mosqueRequestSubmission = z.object({
  type: z.literal("mosque_request"),
  mosqueName: z.string().trim().min(1).max(200),
  website: z
    .string()
    .trim()
    .min(1, { message: "Enter the mosque website or Facebook page URL" })
    .max(1000)
    .refine((value) => /^https?:\/\/\S+$/i.test(value), {
      message: "Enter a website starting with http:// or https://",
    }),
  city: z.string().trim().max(120).optional(),
  email: z.email().max(254),
  "cf-turnstile-response": z.string().min(1).max(2048),
});

type EmailBinding = {
  send(message: { to: string; from: string; replyTo: string; subject: string; text: string }): Promise<void>;
};

type CloudflareEmailEnv = { EMAIL: EmailBinding };

function failure(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

async function passesTurnstile(secret: string, token: string): Promise<boolean> {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(10_000),
  });
  // SAFETY: Cloudflare siteverify returns { success: boolean }; anything else fails closed.
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

async function withinSendingLimits(headers: Headers): Promise<boolean> {
  const visitor = await checkSharedRateLimit({
    scope: "contact",
    headers,
    limit: PER_VISITOR_HOURLY_LIMIT,
    windowMs: HOUR_MS,
  });
  if (!visitor.allowed) return false;
  // With no headers every caller shares one key, which caps the whole site.
  const site = await checkSharedRateLimit({
    scope: "contact-site",
    headers: new Headers(),
    limit: SITE_DAILY_LIMIT,
    windowMs: 24 * HOUR_MS,
  });
  return site.allowed;
}

export async function POST(request: Request): Promise<Response> {
  const secret =
    process.env.TURNSTILE_SECRET_KEY ?? (process.env.NODE_ENV === "production" ? undefined : TEST_SECRET);
  if (!secret) {
    console.error("Contact form: TURNSTILE_SECRET_KEY is not set.");
    return failure(503, "The form is unavailable. Please try again later.");
  }

  const form = await request.formData().catch(() => null);
  const fields = form ? Object.fromEntries(form) : null;
  const isMosqueRequest = fields?.type === "mosque_request";
  const parsed = isMosqueRequest
    ? mosqueRequestSubmission.safeParse(fields)
    : contactSubmission.safeParse(fields);
  if (!parsed.success) {
    return failure(
      400,
      isMosqueRequest
        ? "Check the mosque name, website and email, and complete the verification."
        : "Check your name, email and message, and complete the verification.",
    );
  }
  const token = parsed.data["cf-turnstile-response"];

  try {
    if (!(await passesTurnstile(secret, token))) {
      return failure(403, "Verification failed. Please try again.");
    }
    if (!(await withinSendingLimits(request.headers))) {
      return failure(429, "Too many requests. Please try again later.");
    }
    const { env } = getCloudflareContext();
    // SAFETY: wrangler.jsonc binds EMAIL on deploy; CloudflareEnv just names that binding.
    const emailBinding = (env as CloudflareEmailEnv).EMAIL;
    if (isMosqueRequest) {
      // SAFETY: isMosqueRequest selected mosqueRequestSubmission, so parsed.data matches it.
      const { mosqueName, website, city, email } = parsed.data as z.infer<typeof mosqueRequestSubmission>;
      const cleanName = mosqueName.replace(/\s+/g, " ");
      await emailBinding.send({
        to: TO,
        from: FROM,
        replyTo: email,
        subject: `Request a mosque: ${cleanName}`,
        text: [
          `Mosque requested: ${cleanName}`,
          city ? `City: ${city}` : null,
          `Website: ${website}`,
          `Email: ${email}`,
          "",
          "Sent from the Request a mosque modal.",
        ]
          .filter((line): line is string => line !== null)
          .join("\n"),
      });
    } else {
      // SAFETY: the non-mosque branch parsed with contactSubmission above.
      const { name, email, message } = parsed.data as z.infer<typeof contactSubmission>;
      await emailBinding.send({
        to: TO,
        from: FROM,
        replyTo: email,
        subject: `Masjidly contact: ${name.replace(/\s+/g, " ")}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
    }
  } catch (error) {
    console.error("Contact form: could not send.", error);
    return failure(502, "Your message was not sent. Please try again later.");
  }

  return Response.json({ ok: true });
}
