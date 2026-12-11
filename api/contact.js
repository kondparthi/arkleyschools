/**
 * Contact form endpoint (Vercel serverless function).
 *
 * Sends enquiries via the Resend API to the configured admissions mailbox.
 * Returns 200 only after Resend confirms acceptance (a message id in the
 * response body). Every outcome emits one structured, PII-free log line so
 * delivery problems are visible in Vercel runtime logs:
 *   {"event":"contact","outcome":"...","providerStatus":...,"ts":"..."}
 * Never log names, phone numbers, email addresses, or message content.
 */

const MAX_LENGTHS = {
  parentName: 120,
  email: 254,
  phone: 40,
  childAge: 40,
  interest: 60,
  visitDate: 10,
  message: 4000,
};

const RESEND_TIMEOUT_MS = 10_000;

// Best-effort per-instance rate limit. Serverless instances do not share
// memory, so this bounds abuse per warm instance rather than globally;
// switch to a shared store (e.g. Upstash Redis) if stricter limits are needed.
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 5 };
const rateBuckets = new Map();

function logOutcome(outcome, extra = {}) {
  const line = JSON.stringify({ event: 'contact', outcome, ts: new Date().toISOString(), ...extra });
  if (outcome === 'sent' || outcome === 'honeypot') console.log(line);
  else console.error(line);
}

function respond(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

function clean(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function isPastDate(value) {
  if (!value) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return true;

  const today = new Date().toISOString().slice(0, 10);
  return value < today;
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  if (hits.length >= RATE_LIMIT.max) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  // Prevent unbounded growth across many IPs on a long-lived instance.
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return false;
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser or older clients; validation still applies
  try {
    const host = new URL(origin).hostname;
    return (
      host === 'arkleyschools.com' ||
      host === 'www.arkleyschools.com' ||
      host === 'localhost' ||
      host.endsWith('.vercel.app')
    );
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!isAllowedOrigin(req)) {
    logOutcome('blocked_origin');
    return respond(res, 403, { ok: false, error: 'Forbidden' });
  }

  if (isRateLimited(clientIp(req))) {
    logOutcome('rate_limited');
    return respond(res, 429, { ok: false, error: 'Too many requests. Please try again shortly.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      logOutcome('invalid_body');
      return respond(res, 400, { ok: false, error: 'Invalid request' });
    }
  }

  if (!body || typeof body !== 'object') {
    logOutcome('invalid_body');
    return respond(res, 400, { ok: false, error: 'Invalid request' });
  }

  // Honeypot: pretend success so bots learn nothing, but log the drop so
  // false positives (e.g. browser autofill) are visible in runtime logs.
  if (clean(body.website, 200)) {
    logOutcome('honeypot');
    return respond(res, 200, { ok: true });
  }

  const parentName = clean(body.parentName, MAX_LENGTHS.parentName);
  const email = clean(body.email, MAX_LENGTHS.email).toLowerCase();
  const phone = clean(body.phone, MAX_LENGTHS.phone);
  const childAge = clean(body.childAge, MAX_LENGTHS.childAge);
  // Optional server-side so older cached forms without this field still send.
  const interest = clean(body.interest, MAX_LENGTHS.interest);
  const visitDate = clean(body.visitDate, MAX_LENGTHS.visitDate);
  const message = clean(body.message, MAX_LENGTHS.message);

  if (!parentName || !email || !phone || !childAge) {
    logOutcome('validation_failed');
    return respond(res, 400, { ok: false, error: 'Please complete the required fields' });
  }

  if (!isValidEmail(email) || !isValidPhone(phone) || isPastDate(visitDate)) {
    logOutcome('validation_failed');
    return respond(res, 400, { ok: false, error: 'Please check the submitted details' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL;
  const sender =
    process.env.RESEND_FROM_EMAIL || 'Arkley Schools Admissions <admissions@arkleyschools.com>';

  if (!apiKey || !recipient) {
    logOutcome('config_missing');
    return respond(res, 500, { ok: false, error: 'Contact form is not configured' });
  }

  const safeName = escapeHtml(parentName);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeChildAge = escapeHtml(childAge);
  const safeInterest = escapeHtml(interest || 'Not specified');
  const safeVisitDate = escapeHtml(visitDate || 'Not provided');
  const safeMessage = escapeHtml(message || 'No message provided').replace(/\n/g, '<br />');

  const emailPayload = {
    from: sender,
    to: [recipient],
    reply_to: email,
    subject: 'New Arkley Schools enquiry' + (interest ? ' (' + interest + ')' : '') + ' from ' + parentName,
    text: [
      'New Arkley Schools enquiry',
      '',
      'Parent name: ' + parentName,
      'Email: ' + email,
      'Phone: ' + phone,
      'Child age: ' + childAge,
      'Interested in: ' + (interest || 'Not specified'),
      'Preferred visit date: ' + (visitDate || 'Not provided'),
      '',
      'Message:',
      message || 'No message provided',
    ].join('\n'),
    html:
      '<h2>New Arkley Schools enquiry</h2>' +
      '<p><strong>Parent name:</strong> ' + safeName + '</p>' +
      '<p><strong>Email:</strong> ' + safeEmail + '</p>' +
      '<p><strong>Phone:</strong> ' + safePhone + '</p>' +
      '<p><strong>Child age:</strong> ' + safeChildAge + '</p>' +
      '<p><strong>Interested in:</strong> ' + safeInterest + '</p>' +
      '<p><strong>Preferred visit date:</strong> ' + safeVisitDate + '</p>' +
      '<p><strong>Message:</strong><br />' + safeMessage + '</p>',
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
      signal: controller.signal,
    });

    if (!resendResponse.ok) {
      logOutcome('provider_rejected', { providerStatus: resendResponse.status });
      return respond(res, 502, { ok: false, error: 'Email delivery failed' });
    }

    // Require Resend's acceptance confirmation (a message id), not just a
    // 2xx status, before reporting success to the browser.
    let confirmation = null;
    try {
      confirmation = await resendResponse.json();
    } catch {
      confirmation = null;
    }

    if (!confirmation || typeof confirmation.id !== 'string' || confirmation.id.length === 0) {
      logOutcome('provider_unconfirmed', { providerStatus: resendResponse.status });
      return respond(res, 502, { ok: false, error: 'Email delivery failed' });
    }

    logOutcome('sent', { providerStatus: resendResponse.status });
    return respond(res, 200, { ok: true });
  } catch (error) {
    const category = error?.name === 'AbortError' ? 'provider_timeout' : 'network_error';
    logOutcome(category);
    return respond(res, 502, { ok: false, error: 'Email delivery failed' });
  } finally {
    clearTimeout(timer);
  }
}
