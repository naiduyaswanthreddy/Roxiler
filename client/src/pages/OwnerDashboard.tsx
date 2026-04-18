import React, { useState, useEffect } from 'react';
import { ownerApi } from '../services/api';

interface Rater {
  id: string;
  name: string;
  email: string;
  rating: number;
}

interface DashboardData {
  store: { id: string; name: string; email: string; address: string };
  averageRating: number;
  totalRatings: number;
  raters: Rater[];
}

export const OwnerDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const result = await ownerApi.getDashboard();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <span key={star} className={`text-lg ${star <= rating ? 'text-yellow-400' : 'text-surface-200'}`}>
            ★
          </span>
        ))}
      </div>
    );
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'from-green-500 to-green-600 text-green-600';
    if (rating >= 3) return 'from-yellow-500 to-yellow-600 text-yellow-600';
    return 'from-red-500 to-red-600 text-red-600';
  };

  const getRatingLabel = (rating: number) => {
    if (rating >= 4) return 'Excellent';
    if (rating >= 3) return 'Good';
    return 'Needs Improvement';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-surface-900">Store Owner Dashboard</h1>
        <p className="text-surface-500 mt-1">Monitor your store performance and ratings</p>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-surface-100 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-surface-900">{data.store.name}</h2>
            <p className="text-sm text-surface-500">{data.store.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-surface-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-sm">{data.store.address}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-surface-100 hover:shadow-card transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getRatingColor(data.averageRating)} flex items-center justify-center text-white`}>
              <span className="text-2xl">★</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium bg-surface-100 text-surface-600`}>
              {getRatingLabel(data.averageRating)}
            </span>
          </div>
          <div className="text-4xl font-bold text-surface-900">{data.averageRating.toFixed(1)}</div>
          <div className="flex items-center gap-2 mt-2">
            {renderStars(Math.round(data.averageRating))}
          </div>
          <p className="text-surface-500 text-sm mt-2">Average Rating</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-soft border border-surface-100 hover:shadow-card transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-primary-600">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-surface-900">{data.totalRatings}</div>
          <p className="text-surface-500 text-sm mt-4">Total Ratings</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-surface-100">
        <div className="p-6 border-b border-surface-100">
          <h2 className="text-lg font-semibold text-surface-900">Recent Ratings</h2>
          <p className="text-sm text-surface-500 mt-1">Users who rated your store</p>
        </div>

        {data.raters.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <p className="text-surface-500">No ratings yet</p>
            <p className="text-sm text-surface-400 mt-1">When users rate your store, they'll appear here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-100 bg-surface-50">
                  <th className="text-left py-4 px-6 font-semibold text-surface-700">User</th>
                  <th className="text-left py-4 px-6 font-semibold text-surface-700">Email</th>
                  <th className="text-left py-4 px-6 font-semibold text-surface-700">Rating</th>
                  <th className="text-left py-4 px-6 font-semibold text-surface-700">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {data.raters.map((rater, index) => (
                  <tr key={rater.id} className="border-b border-surface-100 hover:bg-surface-50 transition-colors animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">
                          {rater.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-surface-900">{rater.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-surface-600">{rater.email}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className={`text-lg font-bold ${
                          rater.rating >= 4 ? 'text-green-500' : rater.rating >= 3 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                          {rater.rating}
                        </span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`text-sm ${star <= rater.rating ? 'text-yellow-400' : 'text-surface-200'}`}>★</span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        rater.rating >= 4 ? 'bg-green-100 text-green-700' :
                        rater.rating >= 3 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {rater.rating >= 4 ? 'Positive' : rater.rating >= 3 ? 'Neutral' : 'Negative'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};