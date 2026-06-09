"""
Public API routes for The Circle Event
Non-admin endpoints for fetching website data
"""
from fastapi import APIRouter, HTTPException, Request
from typing import List
import logging

logger = logging.getLogger(__name__)

public_router = APIRouter(prefix="/api/public", tags=["public"])

# ==================== Public Data Routes ====================

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
import uuid
from email_service import email_service

class EnquiryRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=10, max_length=15)
    email: str = Field(None)
    message: str = Field(..., min_length=2, max_length=1000)

@public_router.post("/enquiries")
async def submit_enquiry(request: Request, enquiry: EnquiryRequest):
    """Submit a general enquiry"""
    try:
        db = request.app.state.db
        
        # Prepare enquiry data
        enquiry_dict = enquiry.model_dump()
        enquiry_dict["id"] = str(uuid.uuid4())
        enquiry_dict["created_at"] = datetime.utcnow()
        enquiry_dict["status"] = "New"
        
        # Save to database
        await db.enquiries.insert_one(enquiry_dict)
        enquiry_dict.pop("_id", None)
        
        # Send email notification
        email_sent = email_service.send_enquiry_email(enquiry_dict)
        
        return {
            "success": True, 
            "message": "Enquiry submitted successfully. We will get back to you soon!",
            "email_sent": email_sent,
            "data": enquiry_dict
        }
    except Exception as e:
        logger.error(f"Error submitting enquiry: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to submit enquiry")


@public_router.get("/activities")
async def get_public_activities(request: Request):
    """Get all activities for public display"""
    try:
        db = request.app.state.db
        activities = await db.activities.find({}, {"_id": 0}).to_list(1000)
        return {"success": True, "data": activities}
    except Exception as e:
        logger.error(f"Error fetching activities: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch activities")

@public_router.get("/offers")
async def get_public_offers(request: Request):
    """Get all visible offers"""
    try:
        db = request.app.state.db
        offers = await db.offers.find({"status": "Visible"}, {"_id": 0}).sort("order", 1).to_list(1000)
        return {"success": True, "data": offers}
    except Exception as e:
        logger.error(f"Error fetching offers: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch offers")

@public_router.get("/artists")
async def get_public_artists(request: Request):
    """Get all artists for public display"""
    try:
        db = request.app.state.db
        artists = await db.artists.find({}, {"_id": 0}).to_list(1000)
        return {"success": True, "data": artists}
    except Exception as e:
        logger.error(f"Error fetching artists: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch artists")

@public_router.get("/artists/{artist_id}")
async def get_public_artist(request: Request, artist_id: str):
    """Get single artist by ID for portfolio page"""
    try:
        db = request.app.state.db
        artist = await db.artists.find_one({"id": artist_id}, {"_id": 0})
        if not artist:
            # Try by artistId field as well
            artist = await db.artists.find_one({"artistId": artist_id}, {"_id": 0})
        
        if not artist:
            raise HTTPException(status_code=404, detail="Artist not found")
        
        return {"success": True, "data": artist}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching artist: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch artist")

@public_router.get("/categories")
async def get_public_categories(request: Request):
    """Get all categories"""
    try:
        db = request.app.state.db
        categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
        
        # Separate by limit (first 4 as main, rest as see_all)
        main_categories = categories[:4]
        see_all_categories = categories[4:]
        
        return {
            "success": True,
            "data": {
                "main": main_categories,
                "see_all": see_all_categories,
                "all": categories
            }
        }
    except Exception as e:
        logger.error(f"Error fetching categories: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch categories")

@public_router.get("/content")
async def get_public_content(request: Request):
    """Get site content (hero, about, contact)"""
    try:
        db = request.app.state.db
        content = await db.site_content.find_one({"id": "content-main"}, {"_id": 0})
        
        if not content:
            # Return default content if not found
            content = {
                "hero": {
                    "title": "PHOTOGRAPHY",
                    "subtitle": "Capture Your Special Moments",
                    "buttonText": "Explore Services"
                },
                "about": {
                    "founderName": "Dev R. Chauhan",
                    "experience": "5+",
                    "description": "The Circle Event is your one-stop destination for all event entertainment needs.",
                    "stats": [
                        {"value": "500+", "label": "Events Completed"},
                        {"value": "1000+", "label": "Happy Clients"},
                        {"value": "200+", "label": "Professional Artists"}
                    ]
                },
                "contact": {
                    "phone": "+91 98765 43210",
                    "email": "devchauhan2999@gmail.com",
                    "whatsapp": "+91 98765 43210"
                },
                "footer": {
                    "text": "Your one-stop destination for all event entertainment needs. Making your celebrations unforgettable, one event at a time."
                }
            }
        
        return {"success": True, "data": content}
    except Exception as e:
        logger.error(f"Error fetching content: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch content")

@public_router.get("/reviews")
async def get_public_reviews(request: Request):
    """Get all reviews/testimonials"""
    try:
        db = request.app.state.db
        reviews = await db.reviews.find({"status": "approved"}, {"_id": 0}).to_list(1000)
        return {"success": True, "data": reviews}
    except Exception as e:
        logger.error(f"Error fetching reviews: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch reviews")

@public_router.get("/search")
async def global_search(request: Request, q: str):
    """Global search across all website content"""
    try:
        db = request.app.state.db
        
        if not q or len(q.strip()) == 0:
            return {"success": True, "data": {"activities": [], "categories": [], "artists": []}}
        
        search_term = q.strip()
        
        # Search in activities (case-insensitive)
        activities = await db.activities.find(
            {
                "$or": [
                    {"title": {"$regex": search_term, "$options": "i"}},
                    {"description": {"$regex": search_term, "$options": "i"}},
                    {"category": {"$regex": search_term, "$options": "i"}}
                ]
            },
            {"_id": 0}
        ).to_list(50)
        
        # Search in categories
        categories = await db.categories.find(
            {"name": {"$regex": search_term, "$options": "i"}},
            {"_id": 0}
        ).to_list(20)
        
        # Search in artists
        artists = await db.artists.find(
            {
                "$or": [
                    {"artistName": {"$regex": search_term, "$options": "i"}},
                    {"category": {"$regex": search_term, "$options": "i"}},
                    {"specialities": {"$regex": search_term, "$options": "i"}}
                ]
            },
            {"_id": 0}
        ).to_list(20)
        
        return {
            "success": True,
            "data": {
                "activities": activities,
                "categories": categories,
                "artists": artists,
                "total": len(activities) + len(categories) + len(artists)
            }
        }
    except Exception as e:
        logger.error(f"Error in global search: {str(e)}")
        raise HTTPException(status_code=500, detail="Search failed")

@public_router.get("/trending")
async def get_trending_activities(request: Request):
    """Get trending activities for homepage"""
    try:
        db = request.app.state.db
        trending = await db.trending_activities.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
        return {"success": True, "data": trending}
    except Exception as e:
        logger.error(f"Error fetching trending activities: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch trending activities")
