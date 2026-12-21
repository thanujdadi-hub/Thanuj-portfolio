interface Env {
  SHEETS_WEBHOOK_URL?: string;
  CONTACT_TO_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
  WEBHOOK_SECRET?: string;
  SITE_ORIGIN?: string;
}

interface ContactEventContext {
  request: Request;
  env: Env;
  next: (request?: Request | string, init?: RequestInit) => Promise<Response>;
  waitUntil?: (promise: Promise<unknown>) => void;
}

const ALLOWED_ORIGINS = new Set([
  'https://navfolio.pages.dev',
  'http://localhost:5173',
  'http://localhost:8788',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:8788',
]);

const PREVIEW_ORIGIN_REGEX =
  /^https:\/\/[a-z0-9-]{1,63}\.navfolio\.pages\.dev$/;

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const IP_COOLDOWN_SECONDS = 60;
const EMAIL_COOLDOWN_SECONDS = 600;
const MAX_EMAIL_LENGTH = 254;
const MAX_RESUME_BYTES = 2 * 1024 * 1024;

const RESUME_FILENAME = 'Dadi_Thanuj_Kumar_Resume.pdf';

function isAllowedOrigin(
  origin: string | null,
  env?: Env
): origin is string {
  if (!origin) return false;

  const configuredOrigin = env?.SITE_ORIGIN?.trim().replace(/\/$/, '');

  return (
    ALLOWED_ORIGINS.has(origin) ||
    PREVIEW_ORIGIN_REGEX.test(origin) ||
    (
      configuredOrigin !== undefined &&
      configuredOrigin.length > 0 &&
      origin === configuredOrigin
    )
  );
}

function buildCorsHeaders(
  origin: string | null,
  env?: Env
): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };

  if (isAllowedOrigin(origin, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }

  return headers;
}

function jsonResponse(
  payload: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

function validateSingleEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;

  const trimmed = raw.trim();

  if (
    !trimmed ||
    trimmed.length > MAX_EMAIL_LENGTH ||
    /[\s,;<>\\"'`]/.test(trimmed)
  ) {
    return null;
  }

  const [localPart] = trimmed.split('@');

  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.includes('..')
  ) {
    return null;
  }

  return STRICT_EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);

  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getDefaultCache(): Cache | undefined {
  if (typeof caches === 'undefined') return undefined;

  return (caches as unknown as { default?: Cache }).default;
}

async function isRateLimited(
  ipKey: string,
  emailKey: string
): Promise<boolean> {
  const cache = getDefaultCache();

  if (!cache) return false;

  const [ipHit, emailHit] = await Promise.all([
    cache.match(ipKey),
    cache.match(emailKey),
  ]);

  return Boolean(ipHit || emailHit);
}

async function recordRateLimit(
  ipKey: string,
  emailKey: string
): Promise<void> {
  const cache = getDefaultCache();

  if (!cache) return;

  await Promise.all([
    cache.put(
      ipKey,
      new Response('1', {
        headers: {
          'Cache-Control': `public, max-age=${IP_COOLDOWN_SECONDS}`,
        },
      })
    ),

    cache.put(
      emailKey,
      new Response('1', {
        headers: {
          'Cache-Control': `public, max-age=${EMAIL_COOLDOWN_SECONDS}`,
        },
      })
    ),
  ]);
}

async function verifyTurnstile(
  secretKey: string,
  token: string,
  remoteIp: string
): Promise<boolean> {
  try {
    const form = new URLSearchParams({
      secret: secretKey,
      response: token,
    });

    if (remoteIp && remoteIp !== 'unknown') {
      form.set('remoteip', remoteIp);
    }

    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      }
    );

    if (!res.ok) return false;

    const data = (await res.json().catch(() => null)) as
      | { success?: boolean }
      | null;

    return data?.success === true;
  } catch {
    return false;
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';

  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(
      ...bytes.subarray(offset, offset + chunkSize)
    );
  }

  return btoa(binary);
}

/**
 * FIXED RESUME LOADING FUNCTION
 *
 * Uses Cloudflare Pages context.next() to retrieve
 * the static PDF from public/resume.pdf.
 */
async function loadResumeAsBase64(
  context: ContactEventContext
): Promise<string | null> {
  try {
    const resumeUrl = new URL(
      '/resume.pdf',
      context.request.url
    );

    const response = await context.next(
      new Request(resumeUrl.toString(), {
        method: 'GET',
        headers: {
          Accept: 'application/pdf',
        },
      })
    );

    if (!response.ok) {
      console.error(
        '[Contact API] Resume request failed:',
        response.status
      );

      return null;
    }

    const buffer = await response.arrayBuffer();

    if (
      !buffer.byteLength ||
      buffer.byteLength > MAX_RESUME_BYTES
    ) {
      return null;
    }

    const bytes = new Uint8Array(buffer);

    if (
      bytes.length < 5 ||
      new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-'
    ) {
      return null;
    }

    return bytesToBase64(bytes);

  } catch (error) {
    console.error(
      '[Contact API] Could not load resume PDF:',
      error
    );

    return null;
  }
}

export const onRequestOptions = async (
  context: ContactEventContext
) => {
  const origin = context.request.headers.get('Origin');

  if (!isAllowedOrigin(origin, context.env)) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(origin, context.env),
  });
};

export const onRequestPost = async (
  context: ContactEventContext
) => {
  const { request, env } = context;

  const origin = request.headers.get('Origin');

  const corsHeaders = buildCorsHeaders(origin, env);

  if (!isAllowedOrigin(origin, env)) {
    return jsonResponse(
      {
        success: false,
        error: 'Forbidden origin.',
      },
      403,
      corsHeaders
    );
  }

  let rawEmail: unknown = '';
  let gotcha: unknown = '';
  let turnstileToken: unknown = '';

  try {
    const contentType =
      request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const body = (await request.json().catch(() => null)) as
        | Record<string, unknown>
        | null;

      if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
      ) {
        return jsonResponse(
          {
            success: false,
            error: 'Invalid request payload.',
          },
          400,
          corsHeaders
        );
      }

      rawEmail = body.email;
      gotcha = body._gotcha;
      turnstileToken = body.turnstileToken;

    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const formData = await request.formData();

      rawEmail = formData.get('email') ?? '';
      gotcha = formData.get('_gotcha') ?? '';
      turnstileToken = formData.get('turnstileToken') ?? '';

    } else {
      return jsonResponse(
        {
          success: false,
          error: 'Unsupported content type.',
        },
        415,
        corsHeaders
      );
    }

  } catch {
    return jsonResponse(
      {
        success: false,
        error: 'Invalid request payload.',
      },
      400,
      corsHeaders
    );
  }

  if (
    typeof gotcha === 'string' &&
    gotcha.trim().length > 0
  ) {
    return jsonResponse(
      {
        success: true,
        message: 'Thank you! Your request has been received.',
      },
      200,
      corsHeaders
    );
  }

  const recipientEmail = validateSingleEmail(rawEmail);

  if (!recipientEmail) {
    return jsonResponse(
      {
        success: false,
        error: 'Please enter a valid email address.',
      },
      400,
      corsHeaders
    );
  }

  const webhookUrl = env.SHEETS_WEBHOOK_URL?.trim();

  if (!webhookUrl || !env.WEBHOOK_SECRET?.trim()) {
    console.error(
      '[Contact API] Required environment variables are missing.'
    );

    return jsonResponse(
      {
        success: false,
        error: 'Resume email delivery is not configured yet.',
      },
      500,
      corsHeaders
    );
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')
      ?.split(',')[0]
      .trim() ||
    'unknown';

  const [ipHash, emailHash] = await Promise.all([
    sha256Hex(clientIp),
    sha256Hex(recipientEmail.toLowerCase()),
  ]);

  const ipCacheKey =
    `https://rate-limit.internal/ip/${ipHash}`;

  const emailCacheKey =
    `https://rate-limit.internal/email/${emailHash}`;

  if (
    await isRateLimited(ipCacheKey, emailCacheKey)
  ) {
    return jsonResponse(
      {
        success: false,
        error: 'Too many requests. Please wait before trying again.',
      },
      429,
      corsHeaders
    );
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token =
      typeof turnstileToken === 'string'
        ? turnstileToken.trim()
        : '';

    if (
      !token ||
      !(await verifyTurnstile(
        env.TURNSTILE_SECRET_KEY,
        token,
        clientIp
      ))
    ) {
      return jsonResponse(
        {
          success: false,
          error: 'Security verification failed. Please refresh and try again.',
        },
        403,
        corsHeaders
      );
    }
  }

  // Load the actual resume PDF.
  const resumeBase64 = await loadResumeAsBase64(context);

  if (!resumeBase64) {
    console.error(
      '[Contact API] Resume PDF unavailable or invalid.'
    );

    return jsonResponse(
      {
        success: false,
        error: 'The resume file could not be loaded. Please try again later.',
      },
      500,
      corsHeaders
    );
  }

  const delivered = await sendResumeViaAppsScript(
    webhookUrl,
    recipientEmail,
    env.WEBHOOK_SECRET,
    resumeBase64
  );

  if (!delivered) {
    return jsonResponse(
      {
        success: false,
        error: 'Could not send the resume email. Please try again later.',
      },
      502,
      corsHeaders
    );
  }

  await recordRateLimit(ipCacheKey, emailCacheKey);

  return jsonResponse(
    {
      success: true,
      message: 'Resume sent! Check your inbox.',
    },
    200,
    corsHeaders
  );
};

async function sendResumeViaAppsScript(
  webhookUrl: string,
  email: string,
  webhookSecret: string,
  resumeBase64: string
): Promise<boolean> {
  const timestamp = new Date().toISOString();

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },

      body: JSON.stringify({
        email,
        timestamp,
        secret: webhookSecret,
        resumeBase64,
        resumeFileName: RESUME_FILENAME,
        resumeMimeType: 'application/pdf',
      }),

      redirect: 'follow',
    });

    const responseText = await response.text().catch(() => '');

    let data: {
      ok?: boolean;
      error?: string;
    } | null = null;

    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        data = null;
      }
    }

    if (response.ok && data?.ok === true) {
      console.log('[Apps Script] Resume email delivered.');

      return true;
    }

    console.error(
      `[Apps Script] HTTP ${response.status}; response=${responseText.slice(0, 240)}`
    );

    return false;

  } catch (error) {
    console.error(
      '[Apps Script] Request failed:',
      error
    );

    return false;
  }
}