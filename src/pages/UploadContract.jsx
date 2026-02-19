import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadClaim } from '../services/api';
import { DocumentArrowUpIcon, DocumentTextIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function UploadContract() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 50 * 1024 * 1024) {
        setStatus('File size exceeds 50MB limit');
        return;
      }
      setFile(selectedFile);
      setStatus('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus('Please select a file first');
      return;
    }

    setLoading(true);
    setStatus('Uploading...');

    try {
      const response = await uploadClaim(file);
      console.log('Full upload response:', response);
      console.log('Response data:', response.data);
      
      // Extract claimId - based on your backend logs, it should be in response.data
      let claimId;
      
      if (typeof response.data === 'string') {
        // If response is directly the claimId string
        claimId = response.data;
      } else if (response.data && response.data.claimId) {
        // If response is an object with claimId property
        claimId = response.data.claimId;
      } else if (response.data && typeof response.data === 'object') {
        // Try to find claimId in the response object
        claimId = response.data.id || response.data._id || response.data.claimId;
      }
      
      if (!claimId) {
        console.error('Could not extract claimId from response:', response.data);
        throw new Error('Could not extract claim ID from response');
      }
      
      console.log('✅ Extracted claimId:', claimId);
      
      // Store claimId in multiple places for redundancy
      localStorage.setItem('lastUploadedClaimId', claimId);
      sessionStorage.setItem('currentClaimId', claimId);
      
      setStatus('Upload successful! Redirecting to analysis...');
      
      // Navigate to loading page with the claimId
      setTimeout(() => {
        navigate(`/review-loading/${claimId}`);
      }, 1500);
      
    } catch (err) {
      console.error('❌ Upload error:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = 'Upload failed. ';
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage += 'Please login again.';
        } else if (err.response.status === 413) {
          errorMessage += 'File too large.';
        } else if (err.response.data) {
          errorMessage += err.response.data.message || JSON.stringify(err.response.data);
        } else {
          errorMessage += 'Server error.';
        }
      } else if (err.request) {
        errorMessage += 'Cannot connect to server.';
      } else {
        errorMessage += err.message;
      }
      
      setStatus(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-primary-800 mb-8 text-center">
        Upload New Claim for Analysis
      </h1>

      <div className="bg-white rounded-xl shadow-lg p-8">
        {/* Upload Area */}
        <div 
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer
            ${file ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}`}
          onClick={() => !file && document.getElementById('fileInput')?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const droppedFile = e.dataTransfer.files?.[0];
            if (droppedFile) {
              if (droppedFile.size > 50 * 1024 * 1024) {
                setStatus('File size exceeds 50MB limit');
                return;
              }
              setFile(droppedFile);
              setStatus('');
            }
          }}
        >
          <DocumentArrowUpIcon className="h-12 w-12 text-primary-500 mx-auto mb-4" />
          
          {!file ? (
            <>
              <p className="text-gray-600 mb-2">
                Drag and drop your file here, or{' '}
                <span className="text-primary-600 hover:text-primary-700 font-medium cursor-pointer">
                  browse
                </span>
              </p>
              <p className="text-sm text-gray-500">
                Supported formats: PDF, DOC, DOCX, TXT (Max 50MB)
              </p>
              <input
                id="fileInput"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </>
          ) : (
            <div className="flex items-center justify-between bg-white p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <DocumentTextIcon className="h-8 w-8 text-primary-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-800">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setStatus('');
                }}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
          )}
        </div>

        {/* Upload Button */}
        {file && (
          <div className="mt-6">
            <button
              onClick={handleUpload}
              disabled={loading}
              className="w-full bg-primary-600 text-white px-6 py-4 rounded-lg hover:bg-primary-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  {status}
                </>
              ) : (
                <>
                  <DocumentArrowUpIcon className="h-5 w-5" />
                  Upload & Analyze
                </>
              )}
            </button>
          </div>
        )}

        {/* Status Message */}
        {status && !loading && (
          <div className={`mt-4 p-4 rounded-lg text-center ${
            status.includes('successful') 
              ? 'bg-green-50 text-green-800 border border-green-200'
              : status.includes('Uploading')
              ? 'bg-blue-50 text-blue-800 border border-blue-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {status}
          </div>
        )}
      </div>
    </div>
  );
}