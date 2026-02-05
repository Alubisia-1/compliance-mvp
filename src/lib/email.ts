import { Resend } from 'resend';

let resendClient: Resend | null = null;

export function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

const fromEmail = process.env.RESEND_FROM_EMAIL || 'compliance@cynea.ai';

export interface DeadlineAlertEmail {
  to: string;
  companyName: string;
  deadlineTitle: string;
  dueDate: string;
  daysRemaining: number;
  regulationName: string;
}

export async function sendDeadlineAlert(data: DeadlineAlertEmail) {
  const resend = getResendClient();

  const urgencyText =
    data.daysRemaining <= 1
      ? 'URGENT: Due tomorrow!'
      : data.daysRemaining <= 3
      ? 'Action required soon'
      : 'Upcoming deadline';

  const subject = `[${urgencyText}] ${data.deadlineTitle} - ${data.regulationName}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #1e293b; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
          .deadline-box { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid ${
            data.daysRemaining <= 1 ? '#ef4444' : data.daysRemaining <= 3 ? '#f59e0b' : '#3b82f6'
          }; }
          .footer { padding: 15px; text-align: center; font-size: 12px; color: #64748b; }
          .btn { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">Cynea Compliance</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.8;">Deadline Alert for ${data.companyName}</p>
          </div>
          <div class="content">
            <h2 style="margin-top: 0;">${urgencyText}</h2>
            <div class="deadline-box">
              <h3 style="margin: 0 0 10px 0;">${data.deadlineTitle}</h3>
              <p style="margin: 0; color: #64748b;">
                <strong>Regulation:</strong> ${data.regulationName}<br>
                <strong>Due Date:</strong> ${data.dueDate}<br>
                <strong>Days Remaining:</strong> ${data.daysRemaining}
              </p>
            </div>
            <p>This deadline requires your attention. Please review and take appropriate action to maintain compliance.</p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/tasks" class="btn">View Tasks</a>
          </div>
          <div class="footer">
            <p>This is an automated message from Cynea Compliance.</p>
            <p>You're receiving this because you have deadline alerts enabled.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const text = `
${urgencyText}

${data.deadlineTitle}
Regulation: ${data.regulationName}
Due Date: ${data.dueDate}
Days Remaining: ${data.daysRemaining}

This deadline requires your attention. Please review and take appropriate action to maintain compliance.

View your tasks: ${process.env.NEXT_PUBLIC_APP_URL}/tasks

--
Cynea Compliance
  `.trim();

  return resend.emails.send({
    from: `Cynea Compliance <${fromEmail}>`,
    to: data.to,
    subject,
    html,
    text,
  });
}

export interface WelcomeEmail {
  to: string;
  name: string;
}

export async function sendWelcomeEmail(data: WelcomeEmail) {
  const resend = getResendClient();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #1e293b; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
          .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
          .footer { padding: 15px; text-align: center; font-size: 12px; color: #64748b; }
          .btn { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 15px; }
          .step { display: flex; align-items: flex-start; margin: 15px 0; }
          .step-num { background: #3b82f6; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; flex-shrink: 0; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">Welcome to Cynea Compliance</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.8;">UK SMB compliance made simple</p>
          </div>
          <div class="content">
            <h2 style="margin-top: 0;">Hi ${data.name},</h2>
            <p>Thank you for signing up for Cynea Compliance. We're here to help you navigate UK regulations with confidence.</p>

            <h3>Getting Started</h3>
            <div class="step">
              <span class="step-num">1</span>
              <div>
                <strong>Enter your company number</strong><br>
                <span style="color: #64748b;">We'll automatically fetch your Companies House details.</span>
              </div>
            </div>
            <div class="step">
              <span class="step-num">2</span>
              <div>
                <strong>Tell us about your data practices</strong><br>
                <span style="color: #64748b;">A few questions to understand which regulations apply.</span>
              </div>
            </div>
            <div class="step">
              <span class="step-num">3</span>
              <div>
                <strong>Get your compliance roadmap</strong><br>
                <span style="color: #64748b;">Prioritized tasks and AI-generated documents.</span>
              </div>
            </div>

            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="btn">Go to Dashboard</a>
          </div>
          <div class="footer">
            <p>Questions? We're here to help at support@cynea.ai</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return resend.emails.send({
    from: `Cynea Compliance <${fromEmail}>`,
    to: data.to,
    subject: 'Welcome to Cynea Compliance',
    html,
  });
}
