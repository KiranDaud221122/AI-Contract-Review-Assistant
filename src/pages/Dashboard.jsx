import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUserClaims } from '../services/api';
import { DocumentArrowUpIcon, ClockIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

export default function Dashboard() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Add this to your Dashboard component
const checkAllClaims = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const userId = localStorage.getItem('userId');
    
    console.log('🔍 Debug Info:');
    console.log('Token:', token ? 'Present' : 'Missing');
    console.log('UserId:', userId);
    
    const response = await fetch('http://localhost:8080/api/v1/claims/user', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-User-Id': userId
      }
    });
    
    const data = await response.json();
    console.log('📋 All user claims:', data);
    
    // Also check fraud analyses
    const fraudResponse = await fetch('http://localhost:8080/api/fraud-analyses/user', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-User-Id': userId
      }
    });
    
    const fraudData = await fraudResponse.json();
    console.log('🔍 All fraud analyses:', fraudData);
    
    alert('Check console for claims data');
  } catch (err) {
    console.error('Debug error:', err);
  }
};

// Add this button to your dashboard
<button
  onClick={checkAllClaims}
  className="text-xs text-gray-500 hover:text-gray-700 underline"
>
  Debug: Check All Claims
</button>
    const fetchClaims = async () => {
      try {
        const res = await getUserClaims();
        setClaims(res.data || []);
      } catch (err) {
        setError('Failed to load claims');
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary-800">Your Claims</h1>
        <Link to="/upload" className="btn-primary flex items-center gap-2">
          <DocumentArrowUpIcon className="h-5 w-5" />
          Upload New Claim
        </Link>
      </div>

      {loading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {claims.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-4">No claims uploaded yet</p>
              <Link to="/upload" className="btn-primary inline-flex items-center gap-2">
                <DocumentArrowUpIcon className="h-5 w-5" />
                Upload Your First Claim
              </Link>
            </div>
          ) : (
            claims.map((claim) => (
              <div key={claim.claimId} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <DocumentTextIcon className="h-8 w-8 text-primary-600" />
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                    {claim.status || 'Processed'}
                  </span>
                </div>
                
                <h3 className="font-semibold text-lg text-primary-800 mb-2 line-clamp-1">
                  {claim.originalFileName}
                </h3>
                
                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  {new Date(claim.submissionDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500">
                    {(claim.fileSizeBytes / 1024).toFixed(0)} KB
                  </span>
                  <Link
                    to={`/review/${claim.claimId}`}
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-1"
                  >
                    View Analysis
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}