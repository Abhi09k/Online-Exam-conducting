import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/App.css';

import { StudentProvider, useStudent } from './context/StudentContext';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ExamManagement from './components/ExamManagement';
import HallTicketGenerator from './components/HallTicketGenerator';
import HallTicketVerifier from './components/HallTicketVerifier';
import EligibleCandidates from './components/EligibleCandidates';
import OnlineExam from './components/OnlineExam';

const ProtectedRoute = ({ children }) => {
  const { student } = useStudent();
  return student ? children : <Navigate to="/" />;
};

const PublicRoute = ({ children }) => {
  const { student } = useStudent();
  return !student ? children : <Navigate to="/dashboard" />;
};

function AppContent() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Container className="mt-4">
          <Routes>
            <Route path="/" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/exams" element={
              <ProtectedRoute>
                <ExamManagement />
              </ProtectedRoute>
            } />
            <Route path="/halltickets" element={
              <ProtectedRoute>
                <HallTicketGenerator />
              </ProtectedRoute>
            } />
            <Route path="/eligible-candidates" element={
  <ProtectedRoute>
    <EligibleCandidates />
  </ProtectedRoute>
} />
<Route path="/online-exam" element={
  <ProtectedRoute>
    <OnlineExam />
  </ProtectedRoute>
} />
            <Route path="/verify" element={
              <ProtectedRoute>
                <HallTicketVerifier />
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Container>
      </div>
    </Router>
  );
}

function App() {
  return (
    <StudentProvider>
      <AppContent />
    </StudentProvider>
  );
}

export default App;