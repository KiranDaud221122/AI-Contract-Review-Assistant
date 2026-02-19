import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFraudAnalysis } from '../services/api';
import { ClockIcon, DocumentMagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function ReviewLoading() {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('AI is analyzing your claim for fraud indicators...');
  const [error, setError] = useState('');
  const [pollCount, setPollCount] = useState(0);
  const [actualClaimId, setActualClaimId] = useState('');

  const loadingMessages = [
    "Scanning claim details for suspicious patterns...",
    "Analyzing document structure and content...",
    "Cross-referencing with known fraud indicators...",
    "Evaluating risk factors and red flags...",
    "Generating comprehensive fraud analysis...",
    "Finalizing AI assessment report...",
    "Almost there! Saving results to database..."
  ];

  useEffect(() => {
    // Get claimId from URL or storage
    let currentClaimId = claimId;
    
    console.log('🔄 ReviewLoading mounted');
    console.log('📍 URL claimId:', claimId);
    console.log('📍 localStorage claimId:', localStorage.getItem('lastUploadedClaimId'));
    console.log('📍 sessionStorage claimId:', sessionStorage.getItem('currentClaimId'));
    
    // If claimId is undefined/invalid, try to recover from storage
    if (!currentClaimId || currentClaimId === 'undefined' || currentClaimId === 'null') {
      const lastClaimId = localStorage.getItem('lastUploadedClaimId');
      const sessionClaimId = sessionStorage.getItem('currentClaimId');
      
      currentClaimId = lastClaimId || sessionClaimId;
      
      if (currentClaimId) {
        console.log('✅ Recovered claimId from storage:', currentClaimId);
        
        // Update the URL without reloading the page
        window.history.replaceState(null, '', `/review-loading/${currentClaimId}`);
      }
    }

    if (!currentClaimId || currentClaimId === 'undefined' || currentClaimId === 'null') {
      setError('No claim ID found. Please try uploading again.');
      return;
    }

    console.log('✅ Using claimId:', currentClaimId);
    setActualClaimId(currentClaimId);

    let messageInterval;
    let pollInterval;
    let successTimeout;

    // Rotate messages
    messageInterval = setInterval(() => {
      setMessage(loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
    }, 4000);

    // Poll for results
    const checkAnalysis = async () => {
      try {
        console.log(`🔍 Polling attempt ${pollCount + 1} for claim:`, currentClaimId);
        
        const res = await getFraudAnalysis(currentClaimId);
        console.log('📡 Response status:', res.status);
        console.log('📦 Response data:', res.data);
        
        // Check if analysis is complete
        if (res.data) {
          const isComplete = 
            res.data.status === 'COMPLETED' ||
            (res.data.summary && res.data.summary.length > 0) ||
            (res.data.fraudIndicators && Array.isArray(res.data.fraudIndicators) && res.data.fraudIndicators.length > 0);
          
          if (isComplete) {
            console.log('🎉 Analysis complete! Redirecting to review page...');
            
            // Clear all intervals
            clearInterval(messageInterval);
            clearInterval(pollInterval);
            
            setMessage('Analysis complete! Redirecting...');
            
            // Store the claimId for the review page
            sessionStorage.setItem('currentClaimId', currentClaimId);
            
            // Redirect to review page
            successTimeout = setTimeout(() => {
              console.log('➡️ Redirecting to:', `/review/${currentClaimId}`);
              navigate(`/review/${currentClaimId}`);
            }, 1500);
          } else {
            console.log('⏳ Analysis still processing...');
            setPollCount(prev => prev + 1);
          }
        }
      } catch (err) {
        console.log(`❌ Poll attempt ${pollCount + 1} failed:`, err.message);
        
        setPollCount(prev => prev + 1);
        
        if (err.response?.status === 404) {
          console.log('⏳ Analysis not ready yet (404) - continuing to poll...');
        } else {
          console.error('Polling error:', err);
        }
        
        // Timeout after 2 minutes
        if (pollCount > 40) {
          setError('Analysis is taking too long. Please check your dashboard.');
          clearInterval(messageInterval);
          clearInterval(pollInterval);
        }
      }
    };

    // Start polling
    console.log('⏱️ Starting polling in 2 seconds...');
    const timer = setTimeout(() => {
      checkAnalysis();
      pollInterval = setInterval(checkAnalysis, 3000);
    }, 2000);

    return () => {
      console.log('🧹 Cleaning up ReviewLoading');
      clearTimeout(timer);
      clearInterval(messageInterval);
      clearInterval(pollInterval);
      if (successTimeout) clearTimeout(successTimeout);
    };
  }, [claimId, navigate, pollCount]);

  // Manual retry function
  const handleRetry = () => {
    window.location.reload();
  };

  if (error) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <DocumentMagnifyingGlassIcon className="h-20 w-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-x-4">
            <button
              onClick={handleRetry}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
            >
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        {/* Animated Icon */}
        <div className="relative mb-8">
          <div className="absolute inset-0 animate-ping">
            <DocumentMagnifyingGlassIcon className="h-20 w-20 text-primary-300 mx-auto" />
          </div>
          <DocumentMagnifyingGlassIcon className="h-20 w-20 text-primary-600 mx-auto relative" />
        </div>

        {/* Claim ID Display */}
        <div className="mb-4">
          <span className="text-xs text-gray-400 block mb-1">Claim ID</span>
          <code className="bg-gray-100 px-3 py-1 rounded text-sm font-mono">
            {actualClaimId || 'Loading...'}
          </code>
        </div>

        {/* Main Message */}
        <h2 className="text-3xl font-bold text-primary-800 mb-4">
          Analyzing Your Claim
        </h2>
        
        <p className="text-xl text-gray-600 mb-8 animate-pulse">
          {message}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(pollCount * 2.5, 95)}%` }}
          ></div>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-6 text-gray-500">
          <div className="flex items-center gap-2">
            <ClockIcon className="h-5 w-5" />
            <span>{pollCount * 3}s elapsed</span>
          </div>
          <div className="text-sm">
            Attempt {pollCount + 1}
          </div>
        </div>

        {/* Status Message */}
        <p className="mt-8 text-sm text-gray-400">
          {pollCount < 5 ? "This usually takes 30-60 seconds" : "Still working on it..."}
        </p>
      </div>
    </div>
  );
}