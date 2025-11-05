
-- Drop indexes
DROP INDEX IF EXISTS idx_holder_contact_logs_holder_id;
DROP INDEX IF EXISTS idx_stock_holders_status;
DROP INDEX IF EXISTS idx_stock_holders_stock_id;
DROP INDEX IF EXISTS idx_stocks_symbol;
DROP INDEX IF EXISTS idx_stocks_company_id;

-- Drop tables in reverse order
DROP TABLE IF EXISTS business_entity;
DROP TABLE IF EXISTS company_contacts;
DROP TABLE IF EXISTS holder_contact_logs;
DROP TABLE IF EXISTS stock_holders;
DROP TABLE IF EXISTS stocks;
DROP TABLE IF EXISTS companies;
