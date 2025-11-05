
-- Add Bitcoinera crypto clients from Germany
INSERT INTO user_profiles (user_id, role, first_name, last_name, phone, country, created_at, updated_at) VALUES
('bitcoinera_001', 'client', 'Hans', 'Mueller', '+49151234567', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_002', 'client', 'Anna', 'Schmidt', '+49152345678', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_003', 'client', 'Klaus', 'Weber', '+49153456789', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_004', 'client', 'Petra', 'Wagner', '+49154567890', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_005', 'client', 'Wolfgang', 'Becker', '+49155678901', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_006', 'client', 'Sabine', 'Schulz', '+49156789012', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_007', 'client', 'Rainer', 'Hoffmann', '+49157890123', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_008', 'client', 'Brigitte', 'Koch', '+49158901234', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_009', 'client', 'Helmut', 'Richter', '+49159012345', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_010', 'client', 'Monika', 'Klein', '+49160123456', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_011', 'client', 'Gunther', 'Wolf', '+49161234567', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_012', 'client', 'Ingrid', 'Schroeder', '+49162345678', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_013', 'client', 'Dieter', 'Neumann', '+49163456789', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_014', 'client', 'Gisela', 'Schwarz', '+49164567890', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_015', 'client', 'Juergen', 'Zimmermann', '+49165678901', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_016', 'client', 'Christa', 'Braun', '+49166789012', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_017', 'client', 'Manfred', 'Krueger', '+49167890123', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_018', 'client', 'Renate', 'Hartmann', '+49168901234', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_019', 'client', 'Werner', 'Lange', '+49169012345', 'Germany', datetime('now'), datetime('now')),
('bitcoinera_020', 'client', 'Ursula', 'Schmitt', '+49170123456', 'Germany', datetime('now'), datetime('now'));

-- Add corresponding client analytics for Bitcoinera clients
INSERT INTO client_analytics (user_id, total_deposits, total_withdrawals, portfolio_value, overall_potential_score, created_at, updated_at) VALUES
('bitcoinera_001', 25000.00, 5000.00, 32000.00, 75, datetime('now'), datetime('now')),
('bitcoinera_002', 15000.00, 2000.00, 18500.00, 68, datetime('now'), datetime('now')),
('bitcoinera_003', 50000.00, 10000.00, 65000.00, 85, datetime('now'), datetime('now')),
('bitcoinera_004', 8000.00, 1000.00, 9200.00, 62, datetime('now'), datetime('now')),
('bitcoinera_005', 35000.00, 7000.00, 42000.00, 78, datetime('now'), datetime('now')),
('bitcoinera_006', 12000.00, 2500.00, 14800.00, 65, datetime('now'), datetime('now')),
('bitcoinera_007', 75000.00, 15000.00, 95000.00, 88, datetime('now'), datetime('now')),
('bitcoinera_008', 18000.00, 3000.00, 22000.00, 70, datetime('now'), datetime('now')),
('bitcoinera_009', 40000.00, 8000.00, 48000.00, 80, datetime('now'), datetime('now')),
('bitcoinera_010', 22000.00, 4000.00, 26500.00, 72, datetime('now'), datetime('now')),
('bitcoinera_011', 60000.00, 12000.00, 72000.00, 82, datetime('now'), datetime('now')),
('bitcoinera_012', 28000.00, 5500.00, 34000.00, 76, datetime('now'), datetime('now')),
('bitcoinera_013', 45000.00, 9000.00, 55000.00, 79, datetime('now'), datetime('now')),
('bitcoinera_014', 16000.00, 3200.00, 19500.00, 67, datetime('now'), datetime('now')),
('bitcoinera_015', 85000.00, 17000.00, 105000.00, 90, datetime('now'), datetime('now')),
('bitcoinera_016', 20000.00, 4000.00, 24000.00, 71, datetime('now'), datetime('now')),
('bitcoinera_017', 55000.00, 11000.00, 68000.00, 83, datetime('now'), datetime('now')),
('bitcoinera_018', 32000.00, 6000.00, 38500.00, 77, datetime('now'), datetime('now')),
('bitcoinera_019', 38000.00, 7500.00, 46000.00, 81, datetime('now'), datetime('now')),
('bitcoinera_020', 26000.00, 5000.00, 31000.00, 74, datetime('now'), datetime('now'));

-- Add some crypto-focused investor profiles
INSERT INTO investor_profiles (user_id, investor_type, accredited_status, investment_limit, risk_tolerance, investment_preferences, aml_status, tax_jurisdiction, portfolio_value, created_at, updated_at) VALUES
('bitcoinera_001', 'retail', FALSE, 50000.00, 'aggressive', 'cryptocurrency,digital_assets', 'approved', 'Germany', 32000.00, datetime('now'), datetime('now')),
('bitcoinera_003', 'accredited', TRUE, 100000.00, 'aggressive', 'cryptocurrency,digital_assets,venture_capital', 'approved', 'Germany', 65000.00, datetime('now'), datetime('now')),
('bitcoinera_005', 'retail', FALSE, 75000.00, 'moderate', 'cryptocurrency,digital_assets,bonds', 'approved', 'Germany', 42000.00, datetime('now'), datetime('now')),
('bitcoinera_007', 'accredited', TRUE, 150000.00, 'aggressive', 'cryptocurrency,digital_assets,venture_capital,private_equity', 'approved', 'Germany', 95000.00, datetime('now'), datetime('now')),
('bitcoinera_009', 'retail', FALSE, 80000.00, 'moderate', 'cryptocurrency,digital_assets,etfs', 'approved', 'Germany', 48000.00, datetime('now'), datetime('now')),
('bitcoinera_011', 'accredited', TRUE, 120000.00, 'aggressive', 'cryptocurrency,digital_assets,derivatives', 'approved', 'Germany', 72000.00, datetime('now'), datetime('now')),
('bitcoinera_013', 'retail', FALSE, 90000.00, 'moderate', 'cryptocurrency,digital_assets,commodities', 'approved', 'Germany', 55000.00, datetime('now'), datetime('now')),
('bitcoinera_015', 'accredited', TRUE, 200000.00, 'aggressive', 'cryptocurrency,digital_assets,venture_capital,hedge_funds', 'approved', 'Germany', 105000.00, datetime('now'), datetime('now')),
('bitcoinera_017', 'accredited', TRUE, 110000.00, 'aggressive', 'cryptocurrency,digital_assets,private_equity', 'approved', 'Germany', 68000.00, datetime('now'), datetime('now')),
('bitcoinera_019', 'retail', FALSE, 85000.00, 'moderate', 'cryptocurrency,digital_assets,stocks', 'approved', 'Germany', 46000.00, datetime('now'), datetime('now'));
