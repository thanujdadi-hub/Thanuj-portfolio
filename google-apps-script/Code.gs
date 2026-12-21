/**
 * Dadi Thanuj Kumar - Portfolio Resume Mailer
 * Google Apps Script Web App
 */

const OWNER_NAME = 'Dadi Thanuj Kumar';
const OWNER_EMAIL = 'thanujdadi@gmail.com';
const RESUME_FILENAME = 'Dadi_Thanuj_Kumar_Resume.pdf';

const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

const EMAIL_RE = /^[A-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;


/**
 * Run once to authorize email sending.
 */
function authorizeMailer() {
  MailApp.getRemainingDailyQuota();

  Logger.log('Email authorization successful!');
}


/**
 * Receives resume requests from the portfolio.
 */
function doPost(e) {

  try {

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({
        ok: false,
        error: 'Missing request body.'
      });
    }

    const payload = JSON.parse(e.postData.contents);

    // Verify secret key
    const expectedSecret =
      PropertiesService.getScriptProperties()
        .getProperty('WEBHOOK_SECRET');

    if (
      !expectedSecret ||
      !payload.secret ||
      !constantTimeEquals(
        String(payload.secret),
        expectedSecret
      )
    ) {
      return jsonResponse({
        ok: false,
        error: 'Request verification failed.'
      });
    }

    // Validate recipient email
    const recipient = String(payload.email || '').trim();

    if (
      !recipient ||
      recipient.length > 254 ||
      !EMAIL_RE.test(recipient)
    ) {
      return jsonResponse({
        ok: false,
        error: 'Invalid email address.'
      });
    }

    // Get resume attachment
    const resumeBase64 = String(payload.resumeBase64 || '');

    if (!resumeBase64) {
      return jsonResponse({
        ok: false,
        error: 'Resume attachment missing.'
      });
    }

    const resumeBytes = Utilities.base64Decode(resumeBase64);

    if (
      !resumeBytes.length ||
      resumeBytes.length > MAX_ATTACHMENT_BYTES
    ) {
      return jsonResponse({
        ok: false,
        error: 'Invalid or oversized PDF.'
      });
    }

    // Verify PDF format
    const pdfHeader = String.fromCharCode(
      ...resumeBytes.slice(0, 5)
    );

    if (pdfHeader !== '%PDF-') {
      return jsonResponse({
        ok: false,
        error: 'Invalid PDF file.'
      });
    }

    const resumeBlob = Utilities.newBlob(
      resumeBytes,
      'application/pdf',
      RESUME_FILENAME
    );

    // Email content
    const subject = OWNER_NAME + ' | Resume';

    const body = [
      'Hello,',
      '',
      'Thank you for your interest in my profile.',
      'Please find my resume attached as a PDF.',
      '',
      'Best regards,',
      OWNER_NAME,
      OWNER_EMAIL
    ].join('\n');

    // Send resume
    MailApp.sendEmail({
      to: recipient,
      subject: subject,
      body: body,
      attachments: [resumeBlob],
      name: OWNER_NAME,
      replyTo: OWNER_EMAIL
    });

    return jsonResponse({
      ok: true,
      message: 'Resume email sent successfully.'
    });

  } catch (error) {

    console.error('Resume mailer error:', error);

    return jsonResponse({
      ok: false,
      error: 'Unable to send resume email.'
    });

  }
}


/**
 * JSON response helper.
 */
function jsonResponse(value) {

  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);

}


/**
 * Secure secret comparison.
 */
function constantTimeEquals(a, b) {

  if (a.length !== b.length) {
    return false;
  }

  let diff = 0;

  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;

}