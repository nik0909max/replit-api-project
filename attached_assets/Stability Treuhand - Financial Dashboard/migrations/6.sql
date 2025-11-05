
-- Insert or update company contact information
INSERT OR REPLACE INTO company_contacts (contact_type, email, phone_switzerland, phone_usa, description, is_primary, created_at, updated_at) VALUES
('general', 'info@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'General inquiries and information', true, datetime('now'), datetime('now')),
('support', 'support@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Customer support and technical assistance', false, datetime('now'), datetime('now')),
('admin', 'treuhand@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Treuhand services and administrative functions', false, datetime('now'), datetime('now'));

-- Update existing business entity information or insert if not exists
UPDATE business_entity SET 
  entity_status = 'Active',
  filing_number = '20244439114',
  filing_type = 'Articles of Organization',
  filing_date = '2024-10-31',
  work_order_number = 'W2024103101670-4032665',
  registered_agent_name = 'NORTHWEST REGISTERED AGENT, LLC',
  registered_agent_address = '401 Ryland St. Ste 200 A, Reno, NV 89502, USA',
  jurisdiction = 'Nevada',
  updated_at = datetime('now')
WHERE entity_name = 'Stability Treuhand LLC';

-- Insert if no rows were updated
INSERT INTO business_entity (entity_name, entity_id, entity_status, filing_number, filing_type, filing_date, work_order_number, registered_agent_name, registered_agent_address, jurisdiction, created_at, updated_at)
SELECT 'Stability Treuhand LLC', 'E44391162024-5', 'Active', '20244439114', 'Articles of Organization', '2024-10-31', 'W2024103101670-4032665', 'NORTHWEST REGISTERED AGENT, LLC', '401 Ryland St. Ste 200 A, Reno, NV 89502, USA', 'Nevada', datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM business_entity WHERE entity_name = 'Stability Treuhand LLC');
