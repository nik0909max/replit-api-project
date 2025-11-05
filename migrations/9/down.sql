
-- Remove Bitcoinera client analytics
DELETE FROM client_analytics WHERE user_id LIKE 'bitcoinera_%';

-- Remove Bitcoinera investor profiles  
DELETE FROM investor_profiles WHERE user_id LIKE 'bitcoinera_%';

-- Remove Bitcoinera user profiles
DELETE FROM user_profiles WHERE user_id LIKE 'bitcoinera_%';
