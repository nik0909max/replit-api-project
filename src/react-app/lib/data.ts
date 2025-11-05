import { Lead, PortfolioStats, DepositPlan, Notification, NavSection } from "@/shared/types";

// Sample leads data
export const leads: Lead[] = [
  {
    id: "1",
    title: "Dr.",
    fullName: "Reto Nötzli",
    email: "reto.noetzli@magenta.de",
    phone: "015157201560",
    location: "88171 Weiler-Simmerberg",
    address: "Scheibener Str. 37",
    investment: "100'000.00",
    created: "July 13, 2023-4:12 pm",
    referralUrl: "http://www.testsieger-anlagen.com/",
    status: "new"
  },
  {
    id: "2",
    title: "",
    fullName: "Marlies Schipper",
    email: "marliesschipper0@gmail.com",
    phone: "00491737591431",
    location: "Bochum",
    address: "Stolzestrasse 24",
    investment: "30000",
    created: "July 13, 2023-12:14 pm",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "contacted"
  },
  {
    id: "3",
    title: "",
    fullName: "Bernd Rüdenauer",
    email: "bernd.ruedenauer@t-online.de",
    phone: "01702446706",
    location: "64342 Seeheim-Jugenheim",
    address: "In den Bodenäckern 13",
    investment: "100 000 €",
    created: "July 13, 2023-10:57 am",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "qualified"
  },
  {
    id: "4",
    title: "Dr.",
    fullName: "Gerald Schmidt",
    email: "luschm@a1.net",
    phone: "069981944283",
    location: "",
    address: "",
    investment: "20000",
    created: "July 13, 2023-6:05 pm",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "new"
  },
  {
    id: "5",
    title: "Dr.",
    fullName: "Siegfried Scherer",
    email: "siegfried-scherer@gmx.net",
    phone: "015206780608",
    location: "58455 Witten",
    address: "Auf dem Knick 8a",
    investment: "",
    created: "July 13, 2023-7:12 pm",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "contacted"
  },
  {
    id: "6",
    title: "Prof.",
    fullName: "Johan Mijnster",
    email: "jwmijnster@hotmail.de",
    phone: "05911258276",
    location: "Wietmarschen",
    address: "Am wildwechsel, 23",
    investment: "25000",
    created: "July 13, 2023-1:25 pm",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=taboola&utm_medium=referral",
    status: "qualified"
  },
  {
    id: "7",
    title: "Dr.",
    fullName: "Amanios Makonnen",
    email: "amaniosmakonnen@yahoo.de",
    phone: "017662564216",
    location: "60487 Frankfurt",
    address: "Ginnheimer Landstrasse 82",
    investment: "",
    created: "July 13, 2023-11:59 am",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "new"
  },
  {
    id: "8",
    title: "",
    fullName: "Rudolf Heigerer",
    email: "rudolf.heigerer@gmail.com",
    phone: "06644507601",
    location: "Mattsee",
    address: "Ausserhof 2/3",
    investment: "50000",
    created: "July 13, 2023-10:31 am",
    referralUrl: "http://www.testsieger-anlagen.com/?utm_source=Outbrain&utm_medium=Discovery",
    status: "contacted"
  }
];

// Portfolio data
export const portfolioStats: PortfolioStats = {
  totalValue: 184292.80,
  dailyGain: 7042.80,
  dailyChange: 4.2,
  stocks: {
    name: "Stocks",
    value: 78420.50,
    percentage: 42.5,
    change: 2.1
  },
  crypto: {
    name: "Crypto",
    value: 42872.30,
    percentage: 23.3,
    change: 5.8
  },
  bonds: {
    name: "Bonds",
    value: 33541.24,
    percentage: 18.2,
    change: -0.5
  },
  cash: {
    name: "Cash",
    value: 19350.74,
    percentage: 10.5,
    change: 0.0
  },
  commodities: {
    name: "Commodities",
    value: 10108.02,
    percentage: 5.5,
    change: 1.2
  }
};

// Deposit plans
export const depositPlans: DepositPlan[] = [
  {
    id: "regular",
    name: "deposit.regularPlan",
    price: 100,
    period: "deposit.perMonth",
    badge: "regular",
    features: [
      { text: "deposit.basicPortfolioTracking", included: true },
      { text: "deposit.marketDataUpdates", included: true },
      { text: "deposit.emailSupport", included: true },
      { text: "deposit.dropNotifications", included: true },
      { text: "deposit.brokerAlerts", included: false },
      { text: "deposit.premiumResearch", included: false }
    ]
  },
  {
    id: "advanced",
    name: "deposit.advancedPlan",
    price: 150,
    period: "deposit.perMonth",
    badge: "advanced",
    features: [
      { text: "deposit.allRegularFeatures", included: true },
      { text: "deposit.brokerAlerts", included: true },
      { text: "deposit.advancedAnalytics", included: true },
      { text: "deposit.premiumResearchReports", included: true },
      { text: "deposit.dailyMarketInsights", included: true },
      { text: "deposit.dedicatedAccountManager", included: false }
    ]
  },
  {
    id: "super",
    name: "deposit.superClient",
    price: 200,
    period: "deposit.perMonth",
    badge: "super",
    isActive: true,
    features: [
      { text: "deposit.allAdvancedFeatures", included: true },
      { text: "deposit.dedicatedAccountManager", included: true },
      { text: "deposit.prioritySupport247", included: true },
      { text: "deposit.exclusiveTradingSignals", included: true },
      { text: "deposit.personalAnalystSessions", included: true },
      { text: "deposit.vipEventInvitations", included: true }
    ]
  }
];

// Notifications
export const notifications: Notification[] = [
  {
    id: "1",
    title: "notifications.portfolioAlert",
    message: "notifications.depositDecreasedMessage",
    time: "notifications.tenMinutesAgo",
    type: "alert",
    isRead: false
  },
  {
    id: "2",
    title: "notifications.marketAnalysis",
    message: "notifications.newMarketAnalysisMessage",
    time: "notifications.oneHourAgo",
    type: "info",
    isRead: false
  },
  {
    id: "3",
    title: "notifications.weeklyReport",
    message: "notifications.weeklyReportMessage",
    time: "notifications.yesterday",
    type: "success",
    isRead: true
  }
];

// Navigation sections
export const navigationSections: NavSection[] = [
  {
    title: "Navigation",
    titleKey: "nav.navigation",
    items: [
      { id: "dashboard", label: "Dashboard", labelKey: "nav.home", icon: "Home", section: "dashboard", active: true },
      { id: "admin", label: "Admin Dashboard", labelKey: "nav.admin", icon: "Shield", section: "admin", roles: ["admin"] },
      { id: "portfolio", label: "Portfolio", labelKey: "nav.portfolio", icon: "PieChart", section: "portfolio" },
      { id: "markets", label: "Markets", labelKey: "nav.markets", icon: "Globe", section: "markets" }
    ]
  },
  {
    title: "Trading",
    titleKey: "nav.trading",
    items: [
      { id: "stocks", label: "Buy/Sell Stocks", labelKey: "nav.stocks", icon: "BarChart3", section: "stocks" },
      { id: "crypto", label: "Buy/Sell Crypto", labelKey: "nav.crypto", icon: "Bitcoin", section: "crypto" },
      { id: "forex", label: "Buy/Sell Forex", labelKey: "nav.forex", icon: "Coins", section: "forex" },
      { id: "commodities", label: "Buy/Sell Commodities", labelKey: "nav.commodities", icon: "Fuel", section: "commodities" },
      { id: "ipo-market", label: "Buy IPO Stocks", labelKey: "nav.ipoMarket", icon: "Building2", section: "ipo-market" }
    ]
  },
  {
    title: "Digital Assets",
    titleKey: "nav.digitalAssets",
    items: [
      { id: "digital-assets", label: "Asset Marketplace", labelKey: "digitalAssets.marketplace", icon: "Coins", section: "digital-assets" },
      { id: "investor-portal", label: "Add Funds", labelKey: "nav.investorPortal", icon: "Wallet", section: "investor-portal" }
    ]
  },
  {
    title: "Research & Tools",
    titleKey: "nav.researchTools",
    items: [
      { id: "research", label: "Market Research", labelKey: "nav.research", icon: "Microscope", section: "research" },
      { id: "screener", label: "Stock Screener", labelKey: "nav.screener", icon: "Filter", section: "screener" }
    ]
  },
  {
    title: "Admin Controls",
    titleKey: "nav.adminControls",
    items: [
      { id: "companies", label: "Add Company", labelKey: "nav.companies", icon: "Building2", section: "companies", roles: ["admin"] },
      { id: "stock-management", label: "Add Stock", labelKey: "admin.stockManagement", icon: "BarChart3", section: "stock-management", roles: ["admin"] },
      { id: "algorithms", label: "Add New Algorithm", labelKey: "admin.tradingAlgorithms", icon: "Bot", section: "algorithms", roles: ["admin"] },
      { id: "leads", label: "Leads Dashboard", labelKey: "admin.leads", icon: "Users", section: "leads", roles: ["admin"] }
    ]
  },
  {
    title: "Account",
    titleKey: "nav.account",
    items: [
      { id: "kyc", label: "KYC Verification", labelKey: "nav.kyc", icon: "BadgeCheck", section: "kyc" },
      { id: "settings", label: "Settings", labelKey: "auth.settings", icon: "Settings", section: "settings" },
      { id: "support", label: "Support", labelKey: "nav.support", icon: "Headphones", section: "support" },
      { id: "contact", label: "Contact", labelKey: "nav.contact", icon: "Mail", section: "contact" }
    ]
  }
];
