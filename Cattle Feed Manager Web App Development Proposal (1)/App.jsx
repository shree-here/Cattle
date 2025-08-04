import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'
import './App.css'

// Import components (we'll create these)
import Dashboard from './components/Dashboard'
import FeedPreparation from './components/FeedPreparation'
import CustomerManagement from './components/CustomerManagement'
import DeliveryPlanning from './components/DeliveryPlanning'
import Navbar from './components/Navbar'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/feed-preparation" element={<FeedPreparation />} />
            <Route path="/customers" element={<CustomerManagement />} />
            <Route path="/delivery" element={<DeliveryPlanning />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
