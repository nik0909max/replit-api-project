import z from "zod";

// Lead schema and types
export const LeadSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  fullName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  location: z.string().optional(),
  address: z.string().optional(),
  investment: z.string().optional(),
  referralUrl: z.string().optional(),
  created: z.string(),
  status: z.enum(['new', 'contacted', 'qualified'])
});

export type Lead = z.infer<typeof LeadSchema>;

// User Profile types
export interface UserProfile {
  id: number;
  user_id: string;
  role: 'client' | 'admin' | 'support';
  first_name?: string;
  last_name?: string;
  phone?: string;
  country?: string;
  date_of_birth?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// KYC Document types
export interface KYCDocument {
  id: number;
  user_id: string;
  document_type: 'passport' | 'driver_license' | 'national_id' | 'proof_of_address';
  document_url: string;
  status: 'pending' | 'approved' | 'rejected';
  uploaded_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// KYC Verification types
export interface KYCVerification {
  id: number;
  user_id: string;
  identity_verified: boolean;
  address_verified: boolean;
  phone_verified: boolean;
  overall_status: 'pending' | 'approved' | 'rejected';
  verification_date?: string;
  verified_by?: string;
  created_at: string;
  updated_at: string;
}

// Portfolio types
export interface PortfolioAsset {
  name: string;
  value: number;
  percentage: number;
  change: number;
}

export interface PortfolioStats {
  totalValue: number;
  dailyGain: number;
  dailyChange: number;
  stocks: PortfolioAsset;
  crypto: PortfolioAsset;
  bonds: PortfolioAsset;
  cash: PortfolioAsset;
  commodities: PortfolioAsset;
}

// Deposit plan types
export interface DepositPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: Array<{
    text: string;
    included: boolean;
  }>;
  badge: 'regular' | 'advanced' | 'super';
  isActive?: boolean;
}

// Trading algorithm types
export interface TradingMetric {
  label: string;
  value: string;
  icon?: string;
}

// Notification types
export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'alert' | 'info' | 'success';
  isRead: boolean;
}

// Digital Asset types
export interface DigitalAsset {
  id: number;
  asset_name: string;
  asset_symbol: string;
  asset_type: string;
  description: string;
  total_supply: number;
  current_supply: number;
  price_per_token: number;
  minimum_investment: number;
  status: 'draft' | 'active' | 'completed' | 'paused';
  compliance_framework: string;
  jurisdiction: string;
  asset_backing: string;
  risk_rating: string;
  launch_date: string;
  maturity_date?: string;
  issuer_id: string;
  campaign_name?: string;
  raised_amount?: number;
  target_amount?: number;
  investor_count?: number;
  created_at: string;
  updated_at: string;
}

export interface InvestorProfile {
  id: number;
  user_id: string;
  investor_type: 'retail' | 'accredited' | 'institutional' | 'qualified';
  accredited_status: boolean;
  investment_limit?: number;
  risk_tolerance: 'conservative' | 'medium' | 'aggressive';
  investment_preferences: string;
  aml_status: string;
  tax_jurisdiction: string;
  portfolio_value: number;
  created_at: string;
  updated_at: string;
}

export interface AssetHolding {
  id: number;
  investor_id: number;
  asset_id: number;
  quantity: number;
  purchase_price: number;
  purchase_date: string;
  status: string;
  asset_name: string;
  asset_symbol: string;
  current_price: number;
}

export interface AssetTransaction {
  id: number;
  transaction_type: string;
  asset_id: number;
  from_investor_id?: number;
  to_investor_id?: number;
  quantity: number;
  price_per_token: number;
  total_amount: number;
  transaction_fee: number;
  status: 'pending' | 'completed' | 'failed';
  transaction_hash?: string;
  processed_at?: string;
  created_at: string;
}

// Navigation types
export interface NavItem {
  id: string;
  label: string;
  labelKey?: string;
  icon: string;
  section: string;
  active?: boolean;
  roles?: ('client' | 'admin' | 'support')[];
}

export interface NavSection {
  title: string;
  titleKey?: string;
  items: NavItem[];
}
