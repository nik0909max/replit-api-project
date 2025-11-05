
-- Create companies table
CREATE TABLE companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL,
  company_symbol TEXT NOT NULL UNIQUE,
  industry TEXT,
  description TEXT,
  market_cap REAL,
  founded_date DATE,
  headquarters TEXT,
  ceo TEXT,
  employees INTEGER,
  website_url TEXT,
  logo_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  is_public BOOLEAN DEFAULT TRUE,
  is_hidden_from_clients BOOLEAN DEFAULT FALSE,
  last_updated DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create stocks table
CREATE TABLE stocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL,
  stock_symbol TEXT NOT NULL UNIQUE,
  stock_name TEXT NOT NULL,
  current_price REAL NOT NULL,
  previous_close REAL,
  daily_change REAL,
  daily_change_percent REAL,
  volume INTEGER,
  market_cap REAL,
  pe_ratio REAL,
  dividend_yield REAL,
  fifty_two_week_high REAL,
  fifty_two_week_low REAL,
  sector TEXT,
  exchange TEXT,
  currency TEXT DEFAULT 'USD',
  is_outdated BOOLEAN DEFAULT FALSE,
  is_hidden_from_clients BOOLEAN DEFAULT FALSE,
  last_price_update TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create stock holders table with comprehensive status tracking
CREATE TABLE stock_holders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  holder_name TEXT NOT NULL,
  holder_type TEXT NOT NULL, -- individual, institutional, fund, insider
  stock_id INTEGER NOT NULL,
  shares_owned INTEGER NOT NULL,
  ownership_percentage REAL,
  holder_status TEXT NOT NULL DEFAULT 'active', -- contacted, ignore, include, exclude, forbidden, invalid, in_progress
  contact_status TEXT DEFAULT 'not_contacted', -- not_contacted, contacted, responded, no_response
  contact_email TEXT,
  contact_phone TEXT,
  last_contact_date TIMESTAMP,
  notes TEXT,
  is_restricted BOOLEAN DEFAULT FALSE,
  acquisition_date DATE,
  cost_basis REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create contact logs for tracking holder communications
CREATE TABLE holder_contact_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  holder_id INTEGER NOT NULL,
  contact_type TEXT NOT NULL, -- email, phone, letter, meeting
  contact_date TIMESTAMP NOT NULL,
  subject TEXT,
  message TEXT,
  response_received BOOLEAN DEFAULT FALSE,
  response_date TIMESTAMP,
  contacted_by TEXT,
  follow_up_required BOOLEAN DEFAULT FALSE,
  follow_up_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create company contacts table for business entity information
CREATE TABLE company_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_type TEXT NOT NULL, -- general, support, admin, legal, compliance
  email TEXT NOT NULL,
  phone_switzerland TEXT,
  phone_usa TEXT,
  description TEXT,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Stability Treuhand LLC business entity information
INSERT INTO company_contacts (contact_type, email, phone_switzerland, phone_usa, description, is_primary) VALUES
('general', 'info@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Allgemeine Anfragen', TRUE),
('support', 'support@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Kundensupport', FALSE),
('admin', 'treuhand@stability-power-banking.com', '+41 58 590 1123', '+1 646 934 8084', 'Treuhanddienstleistungen', FALSE);

-- Create business entity information table
CREATE TABLE business_entity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_name TEXT NOT NULL,
  entity_id TEXT UNIQUE,
  entity_status TEXT DEFAULT 'Active',
  filing_number TEXT,
  filing_type TEXT,
  filing_date DATE,
  work_order_number TEXT,
  registered_agent_name TEXT,
  registered_agent_address TEXT,
  expiration_date DATE,
  jurisdiction TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Stability Treuhand LLC entity information
INSERT INTO business_entity (
  entity_name, entity_id, entity_status, filing_number, filing_type, filing_date,
  work_order_number, registered_agent_name, registered_agent_address, jurisdiction
) VALUES (
  'Stability Treuhand LLC',
  'E44391162024-5',
  'Active',
  '20244439114',
  'Articles of Organization',
  '2024-10-31',
  'W2024103101670-4032665',
  'NORTHWEST REGISTERED AGENT, LLC',
  '401 Ryland St. Ste 200 A, Reno, NV 89502, USA',
  'Nevada, USA'
);

-- Create indexes for better performance
CREATE INDEX idx_stocks_company_id ON stocks(company_id);
CREATE INDEX idx_stocks_symbol ON stocks(stock_symbol);
CREATE INDEX idx_stock_holders_stock_id ON stock_holders(stock_id);
CREATE INDEX idx_stock_holders_status ON stock_holders(holder_status);
CREATE INDEX idx_holder_contact_logs_holder_id ON holder_contact_logs(holder_id);
