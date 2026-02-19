import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layout & shared components
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadContract from './pages/UploadContract';
import Review from './pages/Review';
import ReviewLoading from './pages/ReviewLoading';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          <Navbar />
          
          <main className="container mx-auto px-4 py-8 max-w-7xl">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/upload"
                element={
                  <ProtectedRoute>
                    <UploadContract />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/review/:contractId"
                element={
                  <ProtectedRoute>
                    <Review />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/review-loading/:contractId"
                element={<ReviewLoading />}
              />
              
              {/* 404 */}
              <Route
                path="*"
                element={
                  <div className="text-center py-20">
                    <h1 className="text-6xl font-bold text-primary-800 mb-6">404</h1>
                    <p className="text-2xl text-gray-600 mb-8">Page not found</p>
                    <Navigate to="/" replace />
                  </div>
                }
              />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;