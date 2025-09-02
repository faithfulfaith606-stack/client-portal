import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';

// Auth Components
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import VerifyEmail from './components/auth/VerifyEmail';

// Client Components
import Dashboard from './components/client/Dashboard';
import CaseLookup from './components/client/CaseLookup';
import MessageCenter from './components/client/MessageCenter';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import LeadManagement from './components/admin/LeadManagement';
import DocumentManager from './components/admin/DocumentManager';
import CampaignManager from './components/admin/CampaignManager';

// Context
import { AuthProvider } from './context/AuthContext';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/case-lookup" element={<CaseLookup />} />
              
              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              
              {/* Protected Client Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/client-portal" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/messages" element={
                <ProtectedRoute>
                  <MessageCenter />
                </ProtectedRoute>
              } />
              
              {/* Protected Admin Routes */}
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/leads" element={
                <ProtectedRoute requireAdmin={true}>
                  <LeadManagement />
                </ProtectedRoute>
              } />
              <Route path="/admin/documents" element={
                <ProtectedRoute requireAdmin={true}>
                  <DocumentManager />
                </ProtectedRoute>
              } />
              <Route path="/admin/campaigns" element={
                <ProtectedRoute requireAdmin={true}>
                  <CampaignManager />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          
          <Footer />
          <Toaster position="top-right" />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;