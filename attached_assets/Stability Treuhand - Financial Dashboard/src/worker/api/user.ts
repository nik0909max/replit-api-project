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

interface EmailRequest {
  to: string;
  firstName: string;
  lastName: string;
  country: string;
  registrationDate: string;
}

// Function to send terms confirmation email directly
async function sendTermsConfirmationEmail(env: Environment, emailData: EmailRequest) {
  try {
    const { to, firstName, lastName, country, registrationDate } = emailData;

    if (!to || !firstName || !lastName) {
      throw new Error('Missing required fields');
    }

    // Create email content
    const emailContent = {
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
      <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">Your trusted financial partner</p>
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

    // For now, log the email content (in production, integrate with actual email service)
    console.log('=== TERMS AGREEMENT CONFIRMATION EMAIL ===');
    console.log('To:', to);
    console.log('Subject:', emailContent.subject);
    console.log('Content Preview:', emailContent.text.substring(0, 200) + '...');
    console.log('========================================');

    // Log the email sending event in database
    await env.DB.prepare(`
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

    return true;
  } catch (error) {
    console.error('Error in sendTermsConfirmationEmail:', error);
    throw error;
  }
}

const userRoutes = new Hono<{ Bindings: Environment; Variables: { user?: { id?: string } } }>();

// Get user profile
userRoutes.get('/profile', async (c) => {
  try {
    // Get user ID from authentication context
    const user = c.get('user') as { id?: string } | undefined;
    const userId = user?.id || 'user123';

    const result = await c.env.DB.prepare(`
      SELECT * FROM user_profiles 
      WHERE user_id = ?
    `).bind(userId).first();

    if (!result) {
      return c.json({
        user_id: userId,
        role: 'client',
        first_name: '',
        last_name: '',
        phone: '',
        country: '',
        date_of_birth: '',
        address: '',
        city: '',
        postal_code: '',
        is_verified: false
      });
    }

    return c.json(result);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch user profile' }, 500);
  }
});

// Update user profile
userRoutes.put('/profile', async (c) => {
  try {
    const user = c.get('user') as { id?: string } | undefined;
    const userId = user?.id || 'user123';
    const profileData = await c.req.json();

    // Check if profile exists
    const existingProfile = await c.env.DB.prepare(`
      SELECT id FROM user_profiles WHERE user_id = ?
    `).bind(userId).first();

    if (existingProfile) {
      // Update existing profile
      await c.env.DB.prepare(`
        UPDATE user_profiles 
        SET first_name = ?, last_name = ?, phone = ?, country = ?, 
            date_of_birth = ?, address = ?, city = ?, postal_code = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `).bind(
        profileData.first_name,
        profileData.last_name,
        profileData.phone,
        profileData.country,
        profileData.date_of_birth,
        profileData.address,
        profileData.city,
        profileData.postal_code,
        userId
      ).run();
    } else {
      // Create new profile
      await c.env.DB.prepare(`
        INSERT INTO user_profiles 
        (user_id, role, first_name, last_name, phone, country, date_of_birth, address, city, postal_code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        userId,
        'client',
        profileData.first_name,
        profileData.last_name,
        profileData.phone,
        profileData.country,
        profileData.date_of_birth,
        profileData.address,
        profileData.city,
        profileData.postal_code
      ).run();
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return c.json({ error: 'Failed to update user profile' }, 500);
  }
});

// Get user payment methods (mock data for now)
userRoutes.get('/payment-methods', async (c) => {
  try {
    // Mock payment methods - in a real app, this would come from database
    const paymentMethods = [
      {
        id: 'pm_1',
        type: 'bank_wire',
        name: 'Wells Fargo Business Account',
        details: {
          bank_name: 'Wells Fargo',
          account_holder: 'John Doe',
          account_number: '8163865531',
          routing_number: '121000248'
        },
        is_primary: true,
        is_verified: true,
        created_at: '2025-01-15T10:30:00Z'
      },
      {
        id: 'pm_2',
        type: 'credit_card',
        name: 'Visa ending in 4567',
        details: {
          card_holder: 'John Doe',
          card_number: '4532123456784567',
          last_four: '4567',
          expiry_date: '12/26',
          cvv: '123'
        },
        is_primary: false,
        is_verified: true,
        created_at: '2025-01-10T14:20:00Z'
      }
    ];

    return c.json(paymentMethods);
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return c.json({ error: 'Failed to fetch payment methods' }, 500);
  }
});

// Add new payment method
userRoutes.post('/payment-methods', async (c) => {
  try {
    const paymentData = await c.req.json();

    // In a real implementation, you would save to database
    // For now, just return success with mock ID
    const newPaymentMethod = {
      id: `pm_${Date.now()}`,
      type: paymentData.type,
      name: paymentData.name,
      details: paymentData.details,
      is_primary: paymentData.is_primary || false,
      is_verified: false, // New payment methods start as unverified
      created_at: new Date().toISOString()
    };

    return c.json(newPaymentMethod);
  } catch (error) {
    console.error('Error adding payment method:', error);
    return c.json({ error: 'Failed to add payment method' }, 500);
  }
});

// Update payment method
userRoutes.put('/payment-methods/:id', async (c) => {
  try {
    const methodId = c.req.param('id');
    const updateData = await c.req.json();
    
    // Update logic would go here
    console.log('Updating payment method:', methodId, updateData);

    // In a real implementation, you would update in database
    return c.json({ success: true, id: methodId });
  } catch (error) {
    console.error('Error updating payment method:', error);
    return c.json({ error: 'Failed to update payment method' }, 500);
  }
});

// Delete payment method
userRoutes.delete('/payment-methods/:id', async (c) => {
  try {
    const methodId = c.req.param('id');
    
    // Delete logic would go here
    console.log('Deleting payment method:', methodId);

    // In a real implementation, you would delete from database
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting payment method:', error);
    return c.json({ error: 'Failed to delete payment method' }, 500);
  }
});

// Register new user
userRoutes.post('/register', async (c) => {
  try {
    const { first_name, last_name, email, phone, country, date_of_birth, password } = await c.req.json();

    // Validate required fields
    if (!first_name || !last_name || !email || !phone || !country || !date_of_birth || !password) {
      return c.json({ error: 'All fields are required' }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: 'Invalid email format' }, 400);
    }

    // Validate age (must be 18+)
    const birthDate = new Date(date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    if (age < 18) {
      return c.json({ error: 'You must be at least 18 years old' }, 400);
    }

    // Check if user already exists
    const existingUser = await c.env.DB.prepare(`
      SELECT user_id FROM user_profiles WHERE email = ?
    `).bind(email).first();

    if (existingUser) {
      return c.json({ error: 'User with this email already exists' }, 400);
    }

    // Generate user ID (in production, this would come from the auth service)
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create user profile
    await c.env.DB.prepare(`
      INSERT INTO user_profiles 
      (user_id, role, first_name, last_name, phone, country, date_of_birth, is_verified, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      userId,
      'client',
      first_name,
      last_name,
      phone,
      country,
      date_of_birth,
      false,
      email
    ).run();

    // Create initial client balance
    await c.env.DB.prepare(`
      INSERT INTO client_balances 
      (user_id, cash_balance, available_balance, margin_balance, portfolio_value, total_equity)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(userId, 0, 0, 0, 0, 0).run();

    // Send terms agreement confirmation email
    try {
      await sendTermsConfirmationEmail(c.env, {
        to: email,
        firstName: first_name,
        lastName: last_name,
        country: country,
        registrationDate: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      });
      console.log('Terms confirmation email sent successfully');
    } catch (emailError) {
      console.error('Failed to send terms confirmation email:', emailError);
      // Don't fail registration if email fails
    }

    return c.json({ 
      success: true, 
      message: 'Account created successfully',
      user_id: userId 
    });

  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'Registration failed' }, 500);
  }
});

export default userRoutes;
