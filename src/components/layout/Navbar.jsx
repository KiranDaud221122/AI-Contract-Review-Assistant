import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DocumentTextIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="bg-gradient-to-r from-primary-800 to-primary-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-3">
            <DocumentTextIcon className="h-8 w-8 text-primary-200" />
            <span className="text-2xl font-bold tracking-tight">
              FraudClaim<span className="text-primary-300">Detector</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="px-4 py-2 text-sm font-medium hover:text-primary-200 transition-colors"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/upload" 
                  className="px-4 py-2 text-sm font-medium hover:text-primary-200 transition-colors"
                >
                  Upload
                </Link>
                
                {/* User Dropdown */}
                <div className="relative ml-2">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 px-3 py-2 bg-primary-700 rounded-lg hover:bg-primary-600 transition-colors"
                  >
                    <UserCircleIcon className="h-5 w-5" />
                    <span className="text-sm font-medium">{user?.name || 'User'}</span>
                  </button>
                  
                  {showDropdown && (
                    <>
                      {/* Backdrop to close dropdown when clicking outside */}
                      <div 
                        className="fixed inset-0 z-10"
                        onClick={() => setShowDropdown(false)}
                      ></div>
                      
                      {/* Dropdown menu */}
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-20">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                        <button
                          onClick={() => {
                            logout();
                            navigate('/login');
                            setShowDropdown(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                        >
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-sm font-medium hover:text-primary-200 transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="ml-2 px-4 py-2 bg-primary-600 text-sm font-medium rounded-lg hover:bg-primary-500 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}