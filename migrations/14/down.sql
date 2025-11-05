
-- Revert the user back to client role
UPDATE user_profiles 
SET role = 'client', 
    is_verified = 0,
    updated_at = datetime('now')
WHERE user_id = 'user_1759238868739_5zetz762x';

-- Remove analytics and balance records
DELETE FROM client_balances WHERE user_id = 'user_1759238868739_5zetz762x';
DELETE FROM client_analytics WHERE user_id = 'user_1759238868739_5zetz762x';
