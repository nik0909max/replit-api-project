import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router";
import { LanguageProvider } from '@/react-app/components/LanguageProvider';
import ErrorBoundary from '@/react-app/components/ErrorBoundary';
import debugManager from '@/react-app/lib/debug';
import HomePage from "@/react-app/pages/Home";
import Portfolio from "@/react-app/pages/Portfolio";
import Markets from "@/react-app/pages/Markets";
import Trading from "@/react-app/pages/Trading";
import Stocks from "@/react-app/pages/Stocks";
import Crypto from "@/react-app/pages/Crypto";
import Forex from "@/react-app/pages/Forex";
import Commodities from "@/react-app/pages/Commodities";
import Research from "@/react-app/pages/Research";
import StockScreener from "@/react-app/pages/StockScreener";
import IPOMarket from "@/react-app/pages/IPOMarket";
import StockManagement from "@/react-app/pages/StockManagement";
import Companies from "@/react-app/pages/Companies";
import CodeAnalysis from "@/react-app/pages/CodeAnalysis";

import Leads from "@/react-app/pages/Leads";
import Settings from "@/react-app/pages/Settings";
import Support from "@/react-app/pages/Support";
import Contact from "@/react-app/pages/Contact";
import Login from "@/react-app/pages/Login";
import AdminLogin from "@/react-app/pages/AdminLogin";
import Register from "@/react-app/pages/Register";
import ClientRegister from "@/react-app/pages/ClientRegister";
import AuthCallback from "@/react-app/pages/AuthCallback";
import ForgotPassword from "@/react-app/pages/ForgotPassword";
import ResetPassword from "@/react-app/pages/ResetPassword";
import KYC from "@/react-app/pages/KYC";
import Admin from "@/react-app/pages/Admin";
import TestAdmin from "@/react-app/pages/TestAdmin";
import DigitalAssets from "@/react-app/pages/DigitalAssets";
import InvestorPortal from "@/react-app/pages/InvestorPortal";
import StabilityIntegrationPage from "@/react-app/pages/StabilityIntegration";
import ClientImport from "@/react-app/pages/ClientImport";
import ProtectedRoute from "@/react-app/components/ProtectedRoute";
import ProtectedAdminRoute from "@/react-app/components/ProtectedAdminRoute";

export default function App() {
  // Initialize debug manager
  React.useEffect(() => {
    debugManager.init();
    return () => debugManager.cleanup();
  }, []);

  return (
    <ErrorBoundary>
      <LanguageProvider>
          <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register/client" element={<ClientRegister />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/portfolio" element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
          <Route path="/markets" element={<ProtectedRoute><Markets /></ProtectedRoute>} />
          <Route path="/trading" element={<ProtectedRoute><Trading /></ProtectedRoute>} />
          <Route path="/stocks" element={<ProtectedRoute><Stocks /></ProtectedRoute>} />
          <Route path="/crypto" element={<ProtectedRoute><Crypto /></ProtectedRoute>} />
          <Route path="/forex" element={<ProtectedRoute><Forex /></ProtectedRoute>} />
          <Route path="/commodities" element={<ProtectedRoute><Commodities /></ProtectedRoute>} />
          <Route path="/ipo-market" element={<ProtectedRoute><IPOMarket /></ProtectedRoute>} />
          <Route path="/algorithms" element={<ProtectedRoute><Trading /></ProtectedRoute>} />
          <Route path="/digital-assets" element={<ProtectedRoute><DigitalAssets /></ProtectedRoute>} />
          <Route path="/investor-portal" element={<ProtectedRoute><InvestorPortal /></ProtectedRoute>} />
          <Route path="/research" element={<ProtectedRoute><Research /></ProtectedRoute>} />
          <Route path="/screener" element={<ProtectedRoute><StockScreener /></ProtectedRoute>} />
          <Route path="/kyc" element={<ProtectedRoute><KYC /></ProtectedRoute>} />
          <Route path="/leads" element={<ProtectedRoute roles={['admin', 'support']}><Leads /></ProtectedRoute>} />
          <Route path="/companies" element={<ProtectedRoute><Companies /></ProtectedRoute>} />
          <Route path="/code-analysis" element={<ProtectedRoute roles={['admin']}><CodeAnalysis /></ProtectedRoute>} />
          <Route path="/stability-integration" element={<ProtectedRoute><StabilityIntegrationPage /></ProtectedRoute>} />
          
          <Route path="/admin" element={<ProtectedAdminRoute><Admin /></ProtectedAdminRoute>} />
          <Route path="/admin/clients/import" element={<ProtectedRoute roles={['admin']}><ClientImport /></ProtectedRoute>} />
          <Route path="/test-admin" element={<ProtectedRoute roles={['admin']}><TestAdmin /></ProtectedRoute>} />
          <Route path="/stock-management" element={<ProtectedRoute roles={['admin']}><StockManagement /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute roles={['admin']}><Settings /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute roles={['admin', 'support']}><Support /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute roles={['admin', 'support']}><Contact /></ProtectedRoute>} />
        </Routes>
          </Router>
        </LanguageProvider>
    </ErrorBoundary>
  );
}
