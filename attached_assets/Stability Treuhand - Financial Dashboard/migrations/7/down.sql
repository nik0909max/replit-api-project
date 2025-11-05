
-- Remove business entity information
DELETE FROM business_entity WHERE entity_name = 'Stability Treuhand LLC';

-- Remove company contacts
DELETE FROM company_contacts WHERE email IN ('info@stability-power-banking.com', 'support@stability-power-banking.com', 'treuhand@stability-power-banking.com');
