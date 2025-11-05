
-- Remove test data in reverse order
DELETE FROM client_trades WHERE user_id IN ('client_001', 'client_002', 'client_003', 'client_004', 'client_005');
DELETE FROM kyc_verifications WHERE user_id IN ('client_001', 'client_002', 'client_003', 'client_004', 'client_005');
DELETE FROM client_analytics WHERE user_id IN ('client_001', 'client_002', 'client_003', 'client_004', 'client_005');
DELETE FROM client_balances WHERE user_id IN ('client_001', 'client_002', 'client_003', 'client_004', 'client_005');
DELETE FROM user_profiles WHERE user_id IN ('client_001', 'client_002', 'client_003', 'client_004', 'client_005');
