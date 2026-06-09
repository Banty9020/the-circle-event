import React, { useState, useEffect } from 'react';
import { Star, CheckCircle, XCircle, Trash2, Clock, MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';

export const ManageReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/reviews`);
      const data = await response.json();
      if (data.success) {
        setReviews(data.data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateReviewStatus = async (id, status) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        fetchReviews();
      }
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const deleteReview = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;
    
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/admin/reviews/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        fetchReviews();
      }
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const filteredReviews = reviews.filter(review => {
    if (filter === 'all') return true;
    return review.status === filter;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111827] p-6 rounded-xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Reviews</h1>
          <p className="text-slate-400 text-sm mt-1">Approve, reject, or delete customer reviews</p>
        </div>
        
        <div className="flex bg-[#1e293b] p-1 rounded-lg border border-slate-700 w-full md:w-auto">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`flex-1 md:flex-none px-4 py-2 text-sm font-medium rounded-md capitalize transition-colors ${
                filter === status 
                  ? 'bg-yellow-500 text-slate-900 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-[#111827] rounded-xl border border-slate-800 p-12 text-center">
          <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No reviews found</h3>
          <p className="text-slate-400">There are no {filter !== 'all' ? filter : ''} reviews to show.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <div key={review.id} className="bg-[#111827] rounded-xl border border-slate-800 p-6 flex flex-col h-full hover:border-slate-700 transition-colors">
              
              {/* Review Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{review.name}</h3>
                  <div className="flex items-center mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Status Badge */}
                <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1 ${
                  review.status === 'approved' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                  review.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                  'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                }`}>
                  {review.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                  {review.status === 'rejected' && <XCircle className="w-3 h-3" />}
                  {review.status === 'pending' && <Clock className="w-3 h-3" />}
                  <span className="capitalize">{review.status}</span>
                </div>
              </div>
              
              {/* Review Content */}
              <div className="flex-1 mb-6">
                <p className="text-slate-300 text-sm italic">"{review.feedback}"</p>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <p className="text-xs text-slate-500">
                    Activity: <span className="text-slate-400 font-medium">{review.activity_title}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted: {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-2">
                {review.status !== 'approved' && (
                  <Button
                    onClick={() => updateReviewStatus(review.id, 'approved')}
                    className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/20"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                )}
                {review.status !== 'rejected' && (
                  <Button
                    onClick={() => updateReviewStatus(review.id, 'rejected')}
                    className="flex-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 border border-orange-500/20"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                )}
                <Button
                  onClick={() => deleteReview(review.id)}
                  className="w-10 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 p-0"
                >
                  <Trash2 className="w-4 h-4 mx-auto" />
                </Button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};
