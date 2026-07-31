const MAX_LENGTHS = {
  parentName: 120,
  email: 254,
  phone: 40,
  childAge: 40,
  visitDate: 10,
  message: 4000,
};

function respond(res, status, payload) {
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return respond(res, 400, { ok: false, error: 'Invalid request' });
    }
  }

  if (!body || typeof body !== 'object') {
    return respond(res, 400, { ok: false, error: 'Invalid request' });
  }

  if (clean(body.website, 200)) {
    return respond(res, 200, { ok: true });
  }

  const parentName = clean(body.parentName, MAX_LENGTHS.parentName);
  const email = clean(body.email, MAX_LENGTHS.email).toLowerCase();
  const phone = clean(body.phone, MAX_LENGTHS.phone);
  const childAge = clean(body.childAge, MAX_LENGTHS.childAge);
  const visitDate = clean(body.visitDate, MAX_LENGTHS.visitDate);
  const message = clean(body.message, MAX_LENGTHS.message);

  if (!parentName || !email || !phone || !childAge) {
    return respond(res, 400, { ok: false, error: 'Please complete the required fields' });
  }

  if (!isValidEmail(email) || !isValidPhone(phone) || isPastDate(visitDate)) {
    return respond(res, 400, { ok: false, error: 'Please check the submitted details' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL;
  const sender = process.env.RESEND_FROM_EMAIL || 'Arkley Schools <noreply@arkleyschools.com>';

  if (!apiKey || !recipient) {
    console.error('Contact form is missing Resend environment configuration');
    return respond(res, 500, { ok: false, error: 'Contact form is not configured' });
  }

  const safeName = escapeHtml(parentName);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeChildAge = escapeHtml(childAge);
  const safeVisitDate = escapeHtml(visitDate || 'Not provided');
  const safeMessage = escapeHtml(message || 'No message provided').replace(/\n/g, '<br />');

  const emailPayload = {
    from: sender,
    to: [recipient],
    reply_to: email,
    subject: 'New Arkley Schools enquiry from ' + parentName,
    text: [
      'New Arkley Schools enquiry',
      '',
      'Parent name: ' + parentName,
      'Email: ' + email,
      'Phone: ' + phone,
      'Child age: ' + childAge,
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
      '<p><strong>Preferred visit date:</strong> ' + safeVisitDate + '</p>' +
      '<p><strong>Message:</strong><br />' + safeMessage + '</p>',
  };

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    if (!resendResponse.ok) {
      console.error('Resend rejected the contact form submission', resendResponse.status);
      return respond(res, 502, { ok: false, error: 'Email delivery failed' });
    }

    return respond(res, 200, { ok: true });
  } catch (error) {
    console.error('Resend contact form request failed', error);
    return respond(res, 502, { ok: false, error: 'Email delivery failed' });
  }
}
