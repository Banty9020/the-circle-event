"""
Reviews routes for The Circle Event
Handles review submission and management
"""
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)

reviews_router = APIRouter(prefix="/api/reviews", tags=["reviews"])

# ==================== Models ====================

class ReviewSubmission(BaseModel):
    activity_id: str
    activity_title: str
    name: str
    rating: int  # 1-5
    feedback: str

class ReviewUpdate(BaseModel):
    status: str  # "pending", "approved", "rejected"

# ==================== Public Routes ====================

@reviews_router.post("/submit")
async def submit_review(request: Request, review: ReviewSubmission):
    """Submit a new review"""
    try:
        db = request.app.state.db
        
        # Validate rating
        if review.rating < 1 or review.rating > 5:
            raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
        
        # Create review document
        review_doc = {
            "id": f"review-{datetime.now(timezone.utc).timestamp()}",
            "activity_id": review.activity_id,
            "activity_title": review.activity_title,
            "name": review.name,
            "rating": review.rating,
            "feedback": review.feedback,
            "status": "pending",  # Requires admin approval
            "created_at": datetime.now(timezone.utc).isoformat(),
            "approved_at": None
        }
        
        await db.reviews.insert_one(review_doc)
        
        logger.info(f"Review submitted: {review.name} for {review.activity_title}")
        return {
            "success": True,
            "message": "Thank you! Your review has been submitted and will appear after admin approval."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error submitting review: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to submit review")

@reviews_router.get("/activity/{activity_id}")
async def get_activity_reviews(request: Request, activity_id: str):
    """Get approved reviews for an activity"""
    try:
        db = request.app.state.db
        
        # Get only approved reviews
        reviews = await db.reviews.find(
            {"activity_id": activity_id, "status": "approved"},
            {"_id": 0}
        ).sort("approved_at", -1).to_list(100)
        
        # Calculate average rating
        if reviews:
            avg_rating = sum(r["rating"] for r in reviews) / len(reviews)
            avg_rating = round(avg_rating, 1)
        else:
            avg_rating = 0
        
        return {
            "success": True,
            "data": {
                "reviews": reviews,
                "total": len(reviews),
                "average_rating": avg_rating
            }
        }
        
    except Exception as e:
        logger.error(f"Error fetching reviews: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch reviews")
