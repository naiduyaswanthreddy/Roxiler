import React, { useState, useEffect } from 'react';
import { storeApi } from '../services/api';

interface Store {
  id: string;
  name: string;
  address: string;
  overallRating: number;
  userRating: number | null;
}

export const StoresPage: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ratingModal, setRatingModal] = useState<{ storeId: string; currentRating: number } | null>(null);

  useEffect(() => {
    const debounce = setTimeout(() => {
      loadStores();
    }, 300);
    return () => clearTimeout(debounce);
  }, [search]);

  const loadStores = async () => {
    setLoading(true);
    try {
      const data = await storeApi.getStores({ search: search || undefined });
      setStores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRating = async (storeId: string, rating: number, isUpdate: boolean) => {
    try {
      if (isUpdate) {
        await storeApi.updateRating(storeId, rating);
      } else {
        await storeApi.submitRating({ storeId, rating });
      }
      loadStores();
      setRatingModal(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const renderStars = (rating: number, size: string = 'text-xl') => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <span key={star} className={`${size} ${star <= rating ? 'text-yellow-400' : 'text-surface-200'}`}>
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-surface-900">Browse Stores</h1>
        <p className="text-surface-500 mt-1">Find and rate your favorite stores</p>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search by store name or address..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-surface-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent shadow-soft transition-all"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : stores.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-surface-100">
          <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <p className="text-surface-500">No stores found</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {stores.map(store => (
            <div
              key={store.id}
              className="bg-white rounded-2xl p-6 shadow-soft border border-surface-100 hover:shadow-card transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white shadow-soft">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-surface-900">{store.name}</h3>
                    <p className="text-surface-500 text-sm mt-1">{store.address}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-yellow-500">
                      {store.overallRating > 0 ? store.overallRating.toFixed(1) : '0.0'}
                    </span>
                    {renderStars(Math.round(store.overallRating), 'text-lg')}
                  </div>
                  <span className="text-xs text-surface-400">Overall Rating</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-100">
                {store.userRating ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-surface-500">Your Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(r => (
                          <span key={r} className={`text-lg ${r <= store.userRating! ? 'text-yellow-400' : 'text-surface-200'}`}>★</span>
                        ))}
                      </div>
                      <span className="font-semibold text-surface-900">{store.userRating}</span>
                    </div>
                    <button
                      onClick={() => setRatingModal({ storeId: store.id, currentRating: store.userRating! })}
                      className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-soft hover:shadow-glow transition-all"
                    >
                      Update Rating
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setRatingModal({ storeId: store.id, currentRating: 0 })}
                    className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium shadow-soft hover:shadow-glow transition-all"
                  >
                    Rate This Store
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingModal && (
        <RatingModal
          storeId={ratingModal.storeId}
          currentRating={ratingModal.currentRating}
          onClose={() => setRatingModal(null)}
          onSubmit={handleSubmitRating}
        />
      )}
    </div>
  );
};

interface RatingModalProps {
  storeId: string;
  currentRating: number;
  onClose: () => void;
  onSubmit: (storeId: string, rating: number, isUpdate: boolean) => void;
}

const RatingModal: React.FC<RatingModalProps> = ({ storeId, currentRating, onClose, onSubmit }) => {
  const [rating, setRating] = useState(currentRating || 3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSubmit(storeId, rating, currentRating > 0);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-surface-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-slide-up">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-surface-900">Rate This Store</h3>
          <p className="text-surface-500 mt-2">How would you rate your experience?</p>
        </div>

        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3, 4, 5].map(r => (
            <button
              key={r}
              onClick={() => setRating(r)}
              className={`w-14 h-14 rounded-2xl text-2xl font-bold transition-all duration-200 ${
                r <= rating
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-soft scale-110'
                  : 'bg-surface-100 text-surface-300 hover:bg-surface-200'
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <div className="text-center mb-8">
          <span className={`text-4xl font-bold ${
            rating >= 4 ? 'text-green-500' : rating >= 3 ? 'text-yellow-500' : 'text-red-500'
          }`}>
            {rating === 5 ? 'Excellent' : rating === 4 ? 'Great' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Poor'}
          </span>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 border-2 border-surface-200 rounded-xl font-medium text-surface-600 hover:bg-surface-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-soft hover:shadow-glow transition-all disabled:opacity-70"
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};