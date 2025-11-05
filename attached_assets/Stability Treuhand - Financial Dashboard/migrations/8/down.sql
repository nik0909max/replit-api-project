
-- Drop system settings
DROP TABLE system_settings;

-- Drop admin actions log
DROP TABLE admin_actions;

-- Drop client analytics
DROP TABLE client_analytics;

-- Drop pricing plans
DROP TABLE pricing_plans;

-- Drop crypto funding
DROP TABLE crypto_funding;

-- Remove columns from user_profiles
ALTER TABLE user_profiles DROP COLUMN assigned_to;
ALTER TABLE user_profiles DROP COLUMN notes;
ALTER TABLE user_profiles DROP COLUMN account_status;
ALTER TABLE user_profiles DROP COLUMN last_activity_date;
ALTER TABLE user_profiles DROP COLUMN risk_score;
