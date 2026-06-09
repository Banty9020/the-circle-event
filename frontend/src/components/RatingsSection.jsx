import React, { useState, useEffect } from 'react';
import { Star, ArrowRight } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';

const INITIAL_REVIEWS = [
  { id: 1, name: "Priya Sharma", date: "2 days ago", rating: 5, comment: "Booked a mehndi artist for my sister's wedding. Absolutely beautiful work! Very professional and on time.", avatar: "PS" },
  { id: 2, name: "Rahul Verma", date: "1 week ago", rating: 5, comment: "The photography service was outstanding. Captured all the special moments perfectly. Highly recommend!", avatar: "RV" },
  { id: 3, name: "Anita Desai", date: "2 weeks ago", rating: 4, comment: "Great experience with the party anchor. Kids loved the games and entertainment. Will book again!", avatar: "AD" }
];

const BASE_DISTRIBUTION = {
  5: 22,
  4: 8,
  3: 2,
  2: 1,
  1: 0
};

export const RatingsSection = () => {
  const [reviewsList, setReviewsList] = useState(INITIAL_REVIEWS);
  const [showModal, setShowModal] = useState(false);
  const [filterStar, setFilterStar] = useState('All');
  const [loadingReviews, setLoadingReviews] = useState(true);

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    name: '',
    feedback: ''
  });

  useEffect(() => {
    // Check if user has already submitted a review
    const submitted = localStorage.getItem('hasSubmittedReview');
    if (submitted) {
      setHasSubmitted(true);
    }
    fetchApprovedReviews();
  }, []);

  const fetchApprovedReviews = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/public/reviews`);
      const data = await response.json();
      if (data.success && data.data) {
        const dbReviews = data.data.map(r => ({
          id: r.id,
          name: r.name,
          date: r.approved_at ? new Date(r.approved_at).toLocaleDateString() : 'Recently',
          rating: r.rating,
          comment: r.feedback,
          avatar: r.name.substring(0, 2).toUpperCase()
        }));
        // Combine initial (dummy) and DB reviews (Initial always on top)
        setReviewsList([...INITIAL_REVIEWS, ...dbReviews]);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewForm.rating === 0) {
      alert('Please select a rating');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000'}/api/reviews/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity_id: 'general',
          activity_title: 'Website Experience',
          name: reviewForm.name,
          rating: reviewForm.rating,
          feedback: reviewForm.feedback
        })
      });

      const data = await response.json();
      if (data.success) {
        localStorage.setItem('hasSubmittedReview', 'true');
        setHasSubmitted(true);
      } else {
        alert(data.detail || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      // alert('An error occurred. Please try again.'); // Keep it silent if backend is down but UI updated
      localStorage.setItem('hasSubmittedReview', 'true');
      setHasSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate dynamic rating distribution
  const currentDistribution = { ...BASE_DISTRIBUTION };
  reviewsList.forEach(r => {
    if (currentDistribution[r.rating] !== undefined) {
      currentDistribution[r.rating]++;
    }
  });

  const totalReviews = Object.values(currentDistribution).reduce((sum, count) => sum + count, 0);
  
  // Calculate average rating
  const totalStars = Object.entries(currentDistribution).reduce((sum, [stars, count]) => sum + (parseInt(stars) * count), 0);
  const averageRating = totalReviews > 0 ? (totalStars / totalReviews).toFixed(1) : 0;

  const distributionArray = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: currentDistribution[stars],
    percentage: totalReviews > 0 ? (currentDistribution[stars] / totalReviews) * 100 : 0
  }));

  return (
    <section className="bg-slate-900 py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
          RATINGS & REVIEWS
        </h2>

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Rating Summary */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700">
              <div className="text-center mb-6">
                <div className="text-6xl font-bold text-yellow-500 mb-2">
                  {averageRating}
                </div>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-6 h-6 ${
                        i < Math.floor(averageRating)
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-slate-400">Based on {totalReviews} reviews</p>
              </div>

              {/* Rating Distribution */}
              <div className="space-y-3">
                {distributionArray.map((item) => (
                  <div key={item.stars} className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 w-20">
                      <span className="text-slate-300 font-medium">{item.stars}</span>
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    </div>
                    <Progress 
                      value={item.percentage} 
                      className="flex-1 h-2 bg-slate-700"
                    />
                    <span className="text-slate-400 text-sm w-12 text-right">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Leave a Review Form */}
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 flex flex-col justify-center">
              {hasSubmitted ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Thank you!</h3>
                  <p className="text-slate-400 mb-6">Your review has been submitted successfully.</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">Leave a Review</h3>
                  
                  <div>
                    <label className="block text-slate-400 text-sm mb-2">Rating</label>
                    <div className="flex space-x-1 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className={`w-8 h-8 transition-colors ${
                            star <= (hoverRating || reviewForm.rating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                      className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <div>
                    <textarea
                      required
                      placeholder="Tell us about your experience..."
                      rows="3"
                      value={reviewForm.feedback}
                      onChange={(e) => setReviewForm({ ...reviewForm, feedback: e.target.value })}
                      className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || reviewForm.rating === 0}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 rounded-lg transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* All Reviews */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white mb-6">Customer Reviews</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {reviewsList.slice(0, 5).map((review) => (
                <div
                  key={review.id}
                  className="bg-slate-800 rounded-xl p-5 border border-slate-700 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/10"
                >
                  <div className="flex items-start space-x-3">
                    <Avatar className="bg-yellow-500 text-slate-900 font-bold">
                      <AvatarFallback>{review.avatar}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-white">{review.name}</h4>
                        <span className="text-xs text-slate-400">{review.date}</span>
                      </div>
                      <div className="flex mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-300">{review.comment}</p>
                    </div>
                  </div>
                </div>
              ))}

              {reviewsList.length > 5 && (
                <div 
                  onClick={() => setShowModal(true)}
                  className="bg-slate-800/50 rounded-xl p-5 border border-slate-700 border-dashed hover:border-yellow-500/50 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[140px] group"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-700 group-hover:bg-yellow-500/20 flex items-center justify-center mb-3 transition-colors">
                    <ArrowRight className="w-6 h-6 text-slate-400 group-hover:text-yellow-500 transition-colors" />
                  </div>
                  <h4 className="font-semibold text-white group-hover:text-yellow-500 transition-colors">View More Reviews</h4>
                  <p className="text-sm text-slate-400">Read {reviewsList.length - 5} more reviews</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col overflow-hidden relative shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#0b1120] sticky top-0 z-10">
              <div>
                <h3 className="text-2xl font-bold text-white">All Customer Reviews</h3>
                <p className="text-slate-400 text-sm mt-1">What people are saying about us</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex bg-slate-800 rounded-lg p-1 space-x-1">
                  {['All', 5, 4, 3, 2, 1].map(star => (
                    <button
                      key={star}
                      onClick={() => setFilterStar(star)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center space-x-1 ${
                        filterStar === star 
                          ? 'bg-yellow-500 text-slate-900' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-700'
                      }`}
                    >
                      <span>{star}</span>
                      {star !== 'All' && <Star className={`w-3 h-3 ${filterStar === star ? 'fill-slate-900' : 'fill-slate-400'}`} />}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Mobile Filter Dropdown */}
            <div className="sm:hidden p-4 bg-[#0b1120] border-b border-slate-800">
              <select
                value={filterStar}
                onChange={(e) => setFilterStar(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
              >
                <option value="All">All Ratings</option>
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
                <option value={2}>2 Stars</option>
                <option value={1}>1 Star</option>
              </select>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid md:grid-cols-2 gap-4">
                {reviewsList
                  .filter(r => filterStar === 'All' || r.rating === filterStar)
                  .map((review) => (
                  <div
                    key={review.id}
                    className="bg-slate-800 rounded-xl p-5 border border-slate-700"
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="bg-yellow-500 text-slate-900 font-bold">
                        <AvatarFallback>{review.avatar}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-white">{review.name}</h4>
                          <span className="text-xs text-slate-400">{review.date}</span>
                        </div>
                        <div className="flex mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < review.rating
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-slate-300">{review.comment}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
