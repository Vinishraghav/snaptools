import { SITE_URL } from '@/lib/siteConfig';

const DESTINATION_EMAIL = (
  process.env.FEEDBACK_RECIPIENT_EMAIL ||
  Buffer.from('dmluaXNoNTIzQGdtYWlsLmNvbQ==', 'base64').toString('utf-8')
).trim();

const DEFAULT_SENDER_EMAIL = (
  process.env.FEEDBACK_DEFAULT_SENDER_EMAIL ||
  Buffer.from('dmluaXNocmFnaGF2LmtlMjAyNGFpbWxAc2VjZS5hYy5pbg==', 'base64').toString('utf-8')
).trim();

const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export interface RelayPayload {
  request: Request;
  subjectPrefix: string;
  rawSenderEmail?: unknown;
  pageUrl?: unknown;
  fields: Record<string, string>;
}

export interface RelayResult {
  ok: boolean;
  status: number;
  message: string;
  needsActivation?: boolean;
}

/** Clamp text inputs to prevent oversized upstream payloads. */
export function sanitizeField(value: unknown, maxLen = 4000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

/**
 * Use the visitor's email when valid; otherwise fall back to the configured
 * default sender address for Gmail Reply-To and body attribution.
 */
function resolveSenderEmail(raw: unknown): { email: string; userProvided: boolean } {
  const candidate = sanitizeField(raw, 254);
  const normalized = candidate.toLowerCase();
  if (
    candidate &&
    normalized !== 'anonymous' &&
    normalized !== 'not provided' &&
    EMAIL_PATTERN.test(candidate)
  ) {
    return { email: candidate, userProvided: true };
  }
  return { email: DEFAULT_SENDER_EMAIL, userProvided: false };
}

/** Normalize Origin and Referer onto canonical HTTPS domain so FormSubmit verifies origin cleanly. */
function resolveRelayUrls(request: Request, pageUrl?: unknown): { origin: string; referer: string } {
  const origin = SITE_URL.startsWith('https://') ? SITE_URL : 'https://snaptool.me';
  const rawCandidate = sanitizeField(pageUrl, 500) || request.headers.get('referer') || '';
  if (rawCandidate) {
    try {
      const parsed = new URL(rawCandidate);
      if (parsed.protocol === 'https:' && (parsed.hostname === 'snaptool.me' || parsed.hostname.endsWith('.snaptool.me'))) {
        return { origin, referer: `${origin}${parsed.pathname}${parsed.search}` };
      }
    } catch {
      // Fall through to canonical contact fallback
    }
  }
  return { origin, referer: `${origin}/contact` };
}

async function sendViaResend(
  apiKey: string,
  subject: string,
  sender: { email: string; userProvided: boolean },
  fields: Record<string, string>,
  referer: string,
): Promise<RelayResult> {
  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || 'SnapTools Feedback <onboarding@resend.dev>';
  const lines = [
    `Sender Email: ${sender.email} (${sender.userProvided ? 'User entered' : 'Default fallback'})`,
    `Source Page: ${referer}`,
    ...Object.entries(fields).map(([key, val]) => `${key}: ${val || '-'}`),
    `Timestamp: ${new Date().toISOString()}`,
  ];

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [DESTINATION_EMAIL],
      reply_to: sender.email,
      subject,
      text: lines.join('\n'),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.warn('Resend forwarding error:', response.status, errText.slice(0, 200));
    return { ok: false, status: 502, message: 'Failed to deliver message right now.' };
  }

  return { ok: true, status: 200, message: 'Message delivered successfully' };
}

async function sendViaFormSubmit(
  subject: string,
  sender: { email: string; userProvided: boolean },
  fields: Record<string, string>,
  origin: string,
  referer: string,
): Promise<RelayResult> {
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(DESTINATION_EMAIL)}`, {
      method: 'POST',
      signal: AbortSignal.timeout(7500),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: referer,
        'User-Agent': 'SnapTools-Relay/1.0 (+https://snaptool.me)',
      },
      body: JSON.stringify({
        _subject: subject,
        _replyto: sender.email,
        email: sender.email,
        senderSource: sender.userProvided ? 'User Entered Email' : 'Default Fallback Email',
        ...fields,
        pageUrl: referer,
        _url: referer,
        _captcha: 'false',
        _template: 'table',
        timestamp: new Date().toISOString(),
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { success?: boolean | string; message?: string }
      | null;

    const delivered = response.ok && (data?.success === true || data?.success === 'true');
    if (!delivered) {
      const upstreamMsg = String(data?.message || '');
      const needsActivation = upstreamMsg.toLowerCase().includes('activation');
      console.warn('FormSubmit relay failed:', response.status, upstreamMsg);
      return {
        ok: false,
        status: needsActivation ? 503 : 502,
        needsActivation,
        message: needsActivation
          ? 'Email relay needs one-time activation confirmation. Check inbox to activate.'
          : 'Unable to forward message right now. Please try again shortly.',
      };
    }

    return { ok: true, status: 200, message: 'Message delivered successfully' };
  } catch (err) {
    console.warn('FormSubmit relay timeout/error (configure RESEND_API_KEY for reliable delivery):', err instanceof Error ? err.message : err);
    return {
      ok: false,
      status: 504,
      message: 'Message relay timed out. Please try again shortly.',
    };
  }
}

/** Dispatch feedback/contact messages through Resend (if configured) or FormSubmit with proper origin headers. */
export async function dispatchFeedbackEmail({
  request,
  subjectPrefix,
  rawSenderEmail,
  pageUrl,
  fields,
}: RelayPayload): Promise<RelayResult> {
  const sender = resolveSenderEmail(rawSenderEmail);
  const { origin, referer } = resolveRelayUrls(request, pageUrl);
  const subject = `${subjectPrefix} — from ${sender.email}`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    return sendViaResend(resendKey, subject, sender, fields, referer);
  }

  return sendViaFormSubmit(subject, sender, fields, origin, referer);
}
