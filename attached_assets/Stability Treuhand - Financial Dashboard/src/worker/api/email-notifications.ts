import { Hono } from 'hono';

type Environment = {
  DB: D1Database;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
  STABILITY_TREUHAND_API_URL: string;
  STABILITY_TREUHAND_API_KEY: string;
  SERPAPI_KEY: string;
  TWELVE_DATA_API_KEY: string;
};

const app = new Hono<{ Bindings: Environment }>();

interface EmailRequest {
  to: string;
  firstName: string;
  lastName: string;
  country: string;
  registrationDate: string;
}

// Template for the Terms Agreement confirmation email
const createTermsConfirmationEmail = (firstName: string, lastName: string, country: string, registrationDate: string) => {
  return {
    subject: 'Terms Agreement Confirmation - Stability Treuhand',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Terms Agreement Confirmation</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #0f172a; color: #ffffff; }
    .container { max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1e293b 0%, #334155 100%); }
    .header { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 40px 30px; text-align: center; }
    .logo { width: 60px; height: 60px; margin: 0 auto 20px; background: #ffffff; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .content { padding: 40px 30px; }
    .highlight-box { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 12px; padding: 25px; margin: 25px 0; }
    .footer { background: #0f172a; padding: 30px; text-align: center; border-top: 1px solid #334155; }
    .button { display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
    .legal-info { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 8px; padding: 20px; margin: 20px 0; font-size: 13px; }
    .contact-info { background: #1e293b; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .status-badge { background: #10b981; color: white; padding: 5px 15px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-block; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">
        <span style="color: #3b82f6; font-weight: bold; font-size: 24px;">ST</span>
      </div>
      <h1 style="margin: 0; font-size: 28px; font-weight: 700;">Stability Treuhand</h1>
      <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">Wealth Management & Investment Banking</p>
    </div>

    <div class="content">
      <h2 style="color: #3b82f6; margin-bottom: 20px;">Terms Agreement Confirmation</h2>
      
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
        Dear ${firstName} ${lastName},
      </p>

      <div class="highlight-box">
        <h3 style="color: #10b981; margin-top: 0; display: flex; align-items: center; gap: 10px;">
          <span class="status-badge">CONFIRMED</span>
          Legal Agreements Accepted
        </h3>
        <p style="margin-bottom: 15px;">We have successfully recorded your acceptance of our legal agreements on <strong>${registrationDate}</strong>.</p>
        
        <div style="margin: 20px 0;">
          <h4 style="color: #3b82f6; margin-bottom: 10px;">Agreements Accepted:</h4>
          <ul style="list-style: none; padding: 0; margin: 0;">
            <li style="padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">✓ Terms of Service</li>
            <li style="padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">✓ Privacy Policy</li>
            <li style="padding: 8px 0;">✓ License Agreement</li>
          </ul>
        </div>
      </div>

      <div class="contact-info">
        <h4 style="color: #3b82f6; margin-top: 0;">Account Information:</h4>
        <p style="margin: 10px 0;"><strong>Name:</strong> ${firstName} ${lastName}</p>
        <p style="margin: 10px 0;"><strong>Country:</strong> ${country}</p>
        <p style="margin: 10px 0;"><strong>Registration Date:</strong> ${registrationDate}</p>
        <p style="margin: 10px 0;"><strong>Status:</strong> <span style="color: #10b981;">Terms Accepted</span></p>
      </div>

      <div class="legal-info">
        <h4 style="color: #f59e0b; margin-top: 0;">Important Next Steps:</h4>
        <ol style="margin: 0; padding-left: 20px;">
          <li style="margin-bottom: 10px;">Complete your account verification process</li>
          <li style="margin-bottom: 10px;">Submit required KYC documentation</li>
          <li style="margin-bottom: 10px;">Set up your investment profile</li>
          <li>Begin exploring our investment opportunities</li>
        </ol>
      </div>

      <div style="text-align: center; margin: 30px 0;">
<a href="/login" class="button">
          Access Your Account
        </a>
      </div>

      <p style="font-size: 14px; line-height: 1.6; color: #94a3b8;">
        If you have any questions about these agreements or need assistance with your account, 
        please don't hesitate to contact our support team.
      </p>
    </div>

    <div class="footer">
      <h4 style="color: #3b82f6; margin-top: 0;">Contact Information</h4>
      <p style="margin: 10px 0; color: #94a3b8;">
        <strong>Stability Treuhand</strong><br>
        Email: support@stabilitytreuhand.com<br>
        Phone: +41 (0) 44 xxx xxxx<br>
        Address: Zürich, Switzerland
      </p>
      
      <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #334155;">
        <p style="font-size: 12px; color: #64748b; margin: 0;">
          This is an automated message. Please do not reply to this email.<br>
          © ${new Date().getFullYear()} Stability Treuhand. All rights reserved.
        </p>
      </div>
    </div>
  </div>
</body>
</html>`,
    text: `
Terms Agreement Confirmation - Stability Treuhand

Dear ${firstName} ${lastName},

We have successfully recorded your acceptance of our legal agreements on ${registrationDate}.

Agreements Accepted:
✓ Terms of Service
✓ Privacy Policy  
✓ License Agreement

Account Information:
- Name: ${firstName} ${lastName}
- Country: ${country}
- Registration Date: ${registrationDate}
- Status: Terms Accepted

Important Next Steps:
1. Complete your account verification process
2. Submit required KYC documentation
3. Set up your investment profile
4. Begin exploring our investment opportunities

Access your account: /login

If you have any questions, please contact our support team.

Best regards,
Stability Treuhand Team

---
This is an automated message. Please do not reply to this email.
© ${new Date().getFullYear()} Stability Treuhand. All rights reserved.
`
  };
};

// Send terms agreement confirmation email
app.post('/send-terms-confirmation', async (c) => {
  try {
    const { to, firstName, lastName, country, registrationDate }: EmailRequest = await c.req.json();

    if (!to || !firstName || !lastName) {
      return c.json({ success: false, error: 'Missing required fields' }, 400);
    }

    const emailContent = createTermsConfirmationEmail(firstName, lastName, country, registrationDate);

    // In a real implementation, you would integrate with an email service like:
    // - SendGrid
    // - AWS SES
    // - Mailgun
    // - Resend
    // 
    // For now, we'll simulate the email sending and log the content
    console.log('=== TERMS AGREEMENT CONFIRMATION EMAIL ===');
    console.log('To:', to);
    console.log('Subject:', emailContent.subject);
    console.log('Content Preview:', emailContent.text.substring(0, 200) + '...');
    console.log('========================================');

    // Simulate email service response
    const emailSent = true; // In real implementation, this would be the actual API call result

    if (emailSent) {
      // Log the email sending event
      await c.env.DB.prepare(`
        INSERT INTO admin_actions (
          admin_user_id, action_type, target_type, target_id, 
          action_description, new_values, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        'system',
        'email_sent',
        'user',
        to,
        'Terms agreement confirmation email sent',
        JSON.stringify({
          email_type: 'terms_confirmation',
          recipient: to,
          firstName,
          lastName,
          country,
          registrationDate
        }),
        new Date().toISOString()
      ).run();

      return c.json({ 
        success: true, 
        message: 'Terms agreement confirmation email sent successfully',
        emailId: `terms_${Date.now()}_${to.replace('@', '_at_')}`
      });
    } else {
      return c.json({ 
        success: false, 
        error: 'Failed to send email' 
      }, 500);
    }

  } catch (error) {
    console.error('Error sending terms confirmation email:', error);
    return c.json({ 
      success: false, 
      error: 'Internal server error' 
    }, 500);
  }
});

// Get email templates
app.get('/templates', async (c) => {
  try {
    return c.json({
      success: true,
      templates: [
        {
          id: 'terms_confirmation',
          name: 'Terms Agreement Confirmation',
          description: 'Sent when user accepts terms of service, privacy policy, and license agreement',
          subject: 'Terms Agreement Confirmation - Stability Treuhand'
        }
      ]
    });
  } catch (error) {
    console.error('Error fetching email templates:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
});

export default app;
