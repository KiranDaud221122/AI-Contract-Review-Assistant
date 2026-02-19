import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheckIcon, DocumentMagnifyingGlassIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function Home() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: DocumentMagnifyingGlassIcon,
      title: 'AI-Powered Analysis',
      description: 'Advanced AI analyzes every claim for potential fraud indicators'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Real-time Detection',
      description: 'Instant fraud detection with detailed red flag identification'
    },
    {
      icon: ChartBarIcon,
      title: 'Risk Assessment',
      description: 'Comprehensive risk scoring and actionable recommendations'
    }
  ];

  return (
    <div className="py-12">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto mb-16">
        <h1 className="text-5xl md:text-6xl font-bold text-primary-800 mb-6 leading-tight">
          AI Fraud Claim
          <span className="text-primary-600 block">Detector & Analyzer</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
          Upload insurance claims and get instant AI-powered fraud analysis. 
          Detect suspicious patterns, red flags, and potential fraud with confidence.
        </p>

        <div className="flex justify-center gap-4">
          {isAuthenticated ? (
            <Link to="/upload" className="btn-primary text-lg">
              Upload New Claim
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn-primary text-lg">
                Get Started Free
              </Link>
              <Link to="/login" className="btn-outline text-lg">
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {features.map((feature, index) => (
          <div key={index} className="card p-8 text-center hover:scale-105 transition-transform duration-200">
            <div className="inline-flex p-4 bg-primary-100 rounded-xl mb-5">
              <feature.icon className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-primary-800 mb-3">
              {feature.title}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      {/* Stats Section */}
      <div className="mt-20 bg-primary-800 text-white rounded-2xl p-8 max-w-4xl mx-auto">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-primary-300">99.9%</div>
            <div className="text-primary-100">Accuracy Rate</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary-300">&lt;30s</div>
            <div className="text-primary-100">Analysis Time</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary-300">24/7</div>
            <div className="text-primary-100">AI Monitoring</div>
          </div>
        </div>
      </div>
    </div>
  );
}