
-- Ensure business entity information is present
INSERT OR REPLACE INTO business_entity 
(entity_name, entity_id, entity_status, filing_number, filing_type, filing_date, 
 registered_agent_name, registered_agent_address, jurisdiction, created_at, updated_at)
VALUES 
('Stability Treuhand LLC', 'E44391162024-5', 'Active', '20244439114', 'Articles of Organization', 
 '2024-10-31', 'NORTHWEST REGISTERED AGENT, LLC', 
 '401 Ryland St. Ste 200 A, Reno, NV 89502, USA', 'Nevada', datetime('now'), datetime('now'));

-- Ensure company contact information is present
INSERT OR REPLACE INTO company_contacts 
(contact_type, email, phone_switzerland, phone_usa, description, is_primary, created_at, updated_at)
VALUES 
('general', 'info@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'General inquiries and information', 1, datetime('now'), datetime('now')),
('support', 'support@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Customer support and assistance', 0, datetime('now'), datetime('now')),
('admin', 'treuhand@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Administrative and trustee services', 0, datetime('now'), datetime('now'));
