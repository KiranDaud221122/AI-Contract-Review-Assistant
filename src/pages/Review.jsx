import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getFraudAnalysis } from '../services/api';
import { 
  ShieldExclamationIcon, 
  FlagIcon, 
  LightBulbIcon,
  DocumentTextIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export default function Review() {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const fetchAnalysis = async () => {
      // Try to recover claimId if it's invalid
      let currentClaimId = claimId;
      
      if (!currentClaimId || currentClaimId === 'undefined' || currentClaimId === 'null') {
        // Try to get from storage
        const savedClaimId = sessionStorage.getItem('currentClaimId') || 
                            localStorage.getItem('lastUploadedClaimId');
        
        if (savedClaimId && savedClaimId !== 'undefined' && savedClaimId !== 'null') {
          console.log('🔄 Recovered claimId from storage:', savedClaimId);
          currentClaimId = savedClaimId;
          // Update URL without reload
          window.history.replaceState(null, '', `/review/${savedClaimId}`);
        } else {
          setError('No valid claim ID found. Please return to dashboard.');
          setLoading(false);
          return;
        }
      }

      if (!currentClaimId) {
        setError('Claim ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔍 Fetching analysis for claim:', currentClaimId);
        
        const res = await getFraudAnalysis(currentClaimId);
        console.log('📊 Analysis received:', res.data);
        
        if (res.data) {
          // Validate that we have meaningful data
          const hasValidData = 
            res.data.status === 'COMPLETED' ||
            res.data.summary ||
            (res.data.fraudIndicators && res.data.fraudIndicators.length > 0) ||
            (res.data.redFlags && res.data.redFlags.length > 0);
          
          if (hasValidData) {
            setAnalysis(res.data);
            setError('');
          } else {
            console.warn('⚠️ Received incomplete analysis data:', res.data);
            setError('Analysis data is incomplete. Please try again later.');
          }
        } else {
          setError('No analysis data received');
        }
      } catch (err) {
        console.error('❌ Failed to load analysis:', err);
        
        if (err.response?.status === 404) {
          setError('Analysis not found. The claim may still be processing or does not exist.');
        } else if (err.response?.status === 401) {
          setError('Your session has expired. Please login again.');
          setTimeout(() => navigate('/login'), 2000);
        } else if (err.response?.status === 500) {
          setError('Server error occurred. Please try again later.');
        } else {
          setError(err.message || 'Failed to load analysis. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [claimId, retryCount, navigate]);

  // Helper function to safely parse JSON strings
  const parseJsonList = (jsonString) => {
    if (!jsonString) return [];
    
    try {
      // If it's already an array, return it
      if (Array.isArray(jsonString)) return jsonString;
      
      // If it's a string, try to parse it
      if (typeof jsonString === 'string') {
        // Check if it looks like a JSON array
        if (jsonString.startsWith('[') && jsonString.endsWith(']')) {
          const parsed = JSON.parse(jsonString);
          return Array.isArray(parsed) ? parsed : [parsed];
        }
        // If it's a single string, return as array
        return [jsonString];
      }
      
      return [];
    } catch (e) {
      console.warn('Failed to parse JSON list:', e);
      // If parsing fails, try to split by commas or return as single item
      if (typeof jsonString === 'string' && jsonString.includes(',')) {
        return jsonString.split(',').map(item => item.trim());
      }
      return [String(jsonString)];
    }
  };

  // Format date safely
  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid date';
    }
  };

  // Handle retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    setError('');
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-primary-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <DocumentTextIcon className="h-8 w-8 text-primary-600 animate-pulse" />
          </div>
        </div>
        <p className="mt-4 text-gray-600">Loading fraud analysis report...</p>
        <p className="text-sm text-gray-400 mt-2">Claim ID: {claimId || 'Processing'}</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-red-50 rounded-xl p-8">
          <ShieldExclamationIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-700 mb-3">Error Loading Analysis</h2>
          <p className="text-red-600 mb-6">{error}</p>
          
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              <ClockIcon className="h-5 w-5" />
              Try Again
            </button>
            <Link
              to="/dashboard"
              className="bg-gray-600 text-white px-6 py-2.5 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
          
          {/* Debug info - remove in production */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-6 p-4 bg-gray-100 rounded-lg text-left">
              <p className="text-sm font-mono text-gray-600">Claim ID: {claimId || 'undefined'}</p>
              <p className="text-sm font-mono text-gray-600">Timestamp: {new Date().toISOString()}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // No analysis state
  if (!analysis) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-yellow-50 rounded-xl p-8">
          <DocumentTextIcon className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-yellow-700 mb-3">Analysis Not Found</h2>
          <p className="text-yellow-600 mb-6">The requested analysis could not be found.</p>
          <Link
            to="/dashboard"
            className="bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors inline-block"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Parse the JSON fields with better error handling
  const fraudIndicators = parseJsonList(analysis.fraudIndicators);
  const redFlags = parseJsonList(analysis.redFlags);
  const recommendations = parseJsonList(analysis.recommendations);

  // Determine status color and icon
  const getStatusConfig = () => {
    const status = analysis.status?.toUpperCase() || 'PROCESSING';
    
    if (status === 'COMPLETED') {
      return {
        bg: 'bg-green-100',
        text: 'text-green-800',
        icon: CheckCircleIcon,
        label: 'Completed'
      };
    } else if (status === 'FAILED') {
      return {
        bg: 'bg-red-100',
        text: 'text-red-800',
        icon: XCircleIcon,
        label: 'Failed'
      };
    } else {
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        icon: ExclamationTriangleIcon,
        label: status
      };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Navigation */}
      <div className="mb-6 flex items-center justify-between">
        <Link 
          to="/dashboard" 
          className="text-primary-600 hover:text-primary-700 flex items-center gap-2 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Dashboard
        </Link>
        
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={handleRetry}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Refresh
          </button>
        )}
      </div>

      {/* Main Report Card */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-800 to-primary-900 px-6 py-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Fraud Analysis Report
              </h1>
              <div className="flex flex-col gap-1">
                <p className="text-primary-200 text-sm font-mono break-all">
                  Claim ID: {analysis.claimId}
                </p>
                <p className="text-primary-200 text-sm">
                  File: {analysis.originalFileName || 'Unknown'}
                </p>
              </div>
            </div>
            <DocumentTextIcon className="h-16 w-16 text-primary-300 hidden md:block" />
          </div>
          
          {/* Status Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 ${statusConfig.bg} ${statusConfig.text}`}>
              <StatusIcon className="h-4 w-4" />
              {statusConfig.label}
            </span>
            
            {analysis.analyzedAt && (
              <span className="text-primary-200 text-sm flex items-center gap-1">
                <ClockIcon className="h-4 w-4" />
                {formatDate(analysis.analyzedAt)}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 space-y-8">
          {/* Summary */}
          {analysis.summary && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-primary-800 flex items-center gap-2">
                <DocumentTextIcon className="h-5 w-5 text-primary-600" />
                Executive Summary
              </h2>
              <div className="bg-gray-50 p-5 md:p-6 rounded-lg border border-gray-100">
                <p className="text-gray-700 leading-relaxed">
                  {analysis.summary}
                </p>
              </div>
            </section>
          )}

          {/* Fraud Indicators */}
          {fraudIndicators.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-primary-800 flex items-center gap-2">
                <FlagIcon className="h-5 w-5 text-red-500" />
                Detected Fraud Indicators
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({fraudIndicators.length})
                </span>
              </h2>
              <div className="bg-red-50 p-5 md:p-6 rounded-lg border border-red-100">
                <ul className="space-y-3">
                  {fraudIndicators.map((indicator, i) => (
                    <li key={i} className="flex items-start gap-2 text-red-700">
                      <span className="text-red-500 font-bold mt-1">•</span>
                      <span className="flex-1">{indicator}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Red Flags */}
          {redFlags.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-primary-800 flex items-center gap-2">
                <ShieldExclamationIcon className="h-5 w-5 text-orange-500" />
                Critical Red Flags
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({redFlags.length})
                </span>
              </h2>
              <div className="bg-orange-50 p-5 md:p-6 rounded-lg border border-orange-100">
                <ul className="space-y-3">
                  {redFlags.map((flag, i) => (
                    <li key={i} className="flex items-start gap-2 text-orange-700">
                      <span className="text-orange-500 font-bold mt-1">•</span>
                      <span className="flex-1">{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-primary-800 flex items-center gap-2">
                <LightBulbIcon className="h-5 w-5 text-primary-600" />
                Recommended Actions
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({recommendations.length})
                </span>
              </h2>
              <div className="bg-primary-50 p-5 md:p-6 rounded-lg border border-primary-100">
                <ul className="space-y-3">
                  {recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-primary-700">
                      <span className="text-primary-500 font-bold mt-1">•</span>
                      <span className="flex-1">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Error Message if any */}
          {analysis.errorMessage && (
            <div className="bg-red-100 border border-red-200 p-4 rounded-lg">
              <p className="text-red-700 font-medium flex items-center gap-2">
                <XCircleIcon className="h-5 w-5" />
                Error: {analysis.errorMessage}
              </p>
            </div>
          )}

          {/* Empty State */}
          {fraudIndicators.length === 0 && 
           redFlags.length === 0 && 
           recommendations.length === 0 && 
           !analysis.summary && (
            <div className="text-center py-8 text-gray-500">
              <DocumentTextIcon className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No analysis data available for this claim.</p>
            </div>
          )}

          {/* Metadata */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
              {analysis.userId && (
                <div>
                  <span className="font-medium">User ID:</span>{' '}
                  <span className="font-mono">{analysis.userId}</span>
                </div>
              )}
              {analysis.originalFileName && (
                <div>
                  <span className="font-medium">Original File:</span>{' '}
                  <span>{analysis.originalFileName}</span>
                </div>
              )}
            </div>
          </div>

          {/* Debug Section - Development Only */}
          {process.env.NODE_ENV === 'development' && (
            <details className="mt-6">
              <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-700">
                Debug: View Raw Response
              </summary>
              <pre className="mt-3 p-4 bg-gray-900 text-gray-100 rounded-lg text-xs overflow-auto max-h-96">
                {JSON.stringify(analysis, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}