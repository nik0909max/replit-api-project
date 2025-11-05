
INSERT INTO user_profiles (
  user_id, 
  role, 
  first_name, 
  last_name, 
  phone, 
  country, 
  is_verified,
  account_status
) VALUES (
  'nikana@niki.us',
  'admin',
  'Niki',
  'Admin',
  '+1-555-0123',
  'US',
  TRUE,
  'active'
) ON CONFLICT(user_id) DO UPDATE SET
  role = 'admin',
  first_name = 'Niki',
  last_name = 'Admin',
  is_verified = TRUE,
  account_status = 'active',
  updated_at = CURRENT_TIMESTAMP;
