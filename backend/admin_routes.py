from fastapi.security import OAuth2PasswordRequestForm
from fastapi import APIRouter, HTTPException, Request, UploadFile, File, Depends, status
from pydantic import BaseModel, Field
from typing import Optional, List
import uuid
import logging
import shutil
import os
from datetime import timedelta
import auth

logger = logging.getLogger(__name__)

# Auth router for login (no protection)
auth_router = APIRouter(prefix="/api/admin/auth", tags=["auth"])

@auth_router.post("/login")
async def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends()):
    db = request.app.state.db
    user = await db.admin_users.find_one({"email": form_data.username}, {"_id": 0})
    if not user or not auth.verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user["email"], "role": user["role"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user["role"], "name": user["name"]}

@auth_router.get("/me")
async def get_me(current_user: dict = Depends(auth.get_current_admin_user)):
    return {"success": True, "data": {"email": current_user["email"], "name": current_user["name"], "role": current_user["role"]}}

class StaffCreate(BaseModel):
    name: str
    email: str
    password: str

@auth_router.post("/staff", dependencies=[Depends(auth.require_owner_role)])
async def create_staff(request: Request, staff: StaffCreate):
    db = request.app.state.db
    if await db.admin_users.find_one({"email": staff.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    from models import AdminUserModel
    new_staff = AdminUserModel(
        email=staff.email,
        password_hash=auth.get_password_hash(staff.password),
        name=staff.name,
        role="staff"
    )
    doc = new_staff.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.admin_users.insert_one(doc)
    doc.pop("_id", None)
    doc.pop("password_hash")
    return {"success": True, "message": "Staff created", "data": doc}

@auth_router.get("/staff", dependencies=[Depends(auth.require_owner_role)])
async def get_staff(request: Request):
    db = request.app.state.db
    staff_members = await db.admin_users.find({"role": "staff"}, {"_id": 0, "password_hash": 0}).to_list(100)
    return {"success": True, "data": staff_members}

@auth_router.delete("/staff/{email}", dependencies=[Depends(auth.require_owner_role)])
async def delete_staff(request: Request, email: str):
    db = request.app.state.db
    result = await db.admin_users.delete_one({"email": email, "role": "staff"})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    return {"success": True, "message": "Staff removed"}

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

@auth_router.post("/change-password")
async def change_password(request: Request, pw_data: ChangePasswordRequest, current_user: dict = Depends(auth.get_current_admin_user)):
    db = request.app.state.db
    if not auth.verify_password(pw_data.current_password, current_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Incorrect current password")
        
    await db.admin_users.update_one(
        {"email": current_user["email"]},
        {"$set": {"password_hash": auth.get_password_hash(pw_data.new_password)}}
    )
    return {"success": True, "message": "Password changed successfully"}

class ProfileUpdateRequest(BaseModel):
    name: str
    email: str

@auth_router.put("/profile")
async def update_profile(request: Request, profile_data: ProfileUpdateRequest, current_user: dict = Depends(auth.get_current_admin_user)):
    db = request.app.state.db
    
    # Check if new email is taken by someone else
    if profile_data.email != current_user["email"]:
        existing = await db.admin_users.find_one({"email": profile_data.email})
        if existing:
            raise HTTPException(status_code=400, detail="Email is already in use by another account")
            
    await db.admin_users.update_one(
        {"email": current_user["email"]},
        {"$set": {"name": profile_data.name, "email": profile_data.email}}
    )
    
    # Generate new token because email (sub) changed
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": profile_data.email, "role": current_user["role"]}, expires_delta=access_token_expires
    )
    
    return {
        "success": True, 
        "message": "Profile updated successfully", 
        "access_token": access_token,
        "data": {"name": profile_data.name, "email": profile_data.email, "role": current_user["role"]}
    }

# Admin router for data management (protected by token)
admin_router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(auth.get_current_admin_user)])

# --- Models ---
class CategoryModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    type: str = "main"
    order: Optional[int] = 0

class ActivityModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str
    description: Optional[str] = None
    price: Optional[str] = None
    rating: Optional[float] = 5.0
    reviews: Optional[int] = 0
    image: Optional[str] = None
    parent_service: Optional[str] = None
    gallery: Optional[list] = []

class ContentModel(BaseModel):
    hero: dict
    about: dict
    contact: dict

# --- Content Routes ---
@admin_router.get("/content")
async def get_content(request: Request):
    db = request.app.state.db
    content = await db.site_content.find_one({"id": "content-main"}, {"_id": 0})
    if not content:
        content = {
            "hero": {"title": "PHOTOGRAPHY", "subtitle": "Capture Your Special Moments", "buttonText": "Explore Services"},
            "about": {
                "founderName": "Dev R. Chauhan", 
                "experience": "5+", 
                "description": "The Circle Event is your one-stop destination.",
                "stats": [
                    {"value": "500+", "label": "Events Completed"},
                    {"value": "1000+", "label": "Happy Clients"},
                    {"value": "200+", "label": "Professional Artists"}
                ]
            },
            "footer": {
                "text": "Your one-stop destination for all event entertainment needs. Making your celebrations unforgettable, one event at a time."
            },
            "contact": {"phone": "+91 98765 43210", "email": "devchauhan2999@gmail.com", "whatsapp": "+91 98765 43210"}
        }
    return {"success": True, "data": content}

@admin_router.put("/content")
async def update_content(request: Request, content: ContentModel):
    db = request.app.state.db
    content_dict = content.model_dump()
    content_dict["id"] = "content-main"
    
    await db.site_content.update_one(
        {"id": "content-main"},
        {"$set": content_dict},
        upsert=True
    )
    return {"success": True, "message": "Content updated successfully"}

# --- Category Routes ---
@admin_router.get("/categories")
async def get_all_categories(request: Request):
    db = request.app.state.db
    categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return {"success": True, "data": categories}

@admin_router.post("/categories")
async def create_category(request: Request, category: CategoryModel):
    db = request.app.state.db
    cat_dict = category.model_dump()
    result = await db.categories.insert_one(cat_dict)
    cat_dict.pop("_id", None)
    return {"success": True, "message": "Category created", "data": cat_dict}

@admin_router.put("/categories/{cat_id}")
async def update_category(request: Request, cat_id: str, category: dict):
    db = request.app.state.db
    category.pop("_id", None)
    category.pop("id", None)
    
    result = await db.categories.update_one({"id": cat_id}, {"$set": category})
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    updated = await db.categories.find_one({"id": cat_id}, {"_id": 0})
    return {"success": True, "message": "Category updated", "data": updated}

@admin_router.delete("/categories/{cat_id}")
async def delete_category(request: Request, cat_id: str):
    db = request.app.state.db
    result = await db.categories.delete_one({"id": cat_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"success": True, "message": "Category deleted"}

# --- Activity Routes ---
@admin_router.get("/activities")
async def get_all_activities(request: Request):
    db = request.app.state.db
    activities = await db.activities.find({}, {"_id": 0}).to_list(1000)
    return {"success": True, "data": activities}

@admin_router.post("/activities")
async def create_activity(request: Request, activity: ActivityModel):
    db = request.app.state.db
    act_dict = activity.model_dump()
    await db.activities.insert_one(act_dict)
    act_dict.pop("_id", None)
    return {"success": True, "message": "Activity created", "data": act_dict}

@admin_router.put("/activities/{act_id}")
async def update_activity(request: Request, act_id: str, activity: dict):
    db = request.app.state.db
    activity.pop("_id", None)
    activity.pop("id", None)
    
    result = await db.activities.update_one({"id": act_id}, {"$set": activity})
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    updated = await db.activities.find_one({"id": act_id}, {"_id": 0})
    return {"success": True, "message": "Activity updated", "data": updated}

@admin_router.delete("/activities/{act_id}")
async def delete_activity(request: Request, act_id: str):
    db = request.app.state.db
    result = await db.activities.delete_one({"id": act_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Activity not found")
    return {"success": True, "message": "Activity deleted"}

# --- Artist Models & Routes ---
class ArtistModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    artistId: Optional[str] = None
    artistName: str
    age: Optional[str] = None
    sex: Optional[str] = None
    category: str
    number: Optional[str] = None
    address: Optional[str] = None
    aadharImage: Optional[str] = None
    gallery: Optional[list] = []
    price: Optional[str] = None
    experience: Optional[str] = None
    image: Optional[str] = None
    specialities: Optional[str] = None
    about: Optional[str] = None
    portfolio_categories: Optional[list] = []

@admin_router.get("/artists")
async def get_all_artists(request: Request):
    db = request.app.state.db
    artists = await db.artists.find({}, {"_id": 0}).to_list(1000)
    return {"success": True, "data": artists}

@admin_router.post("/artists")
async def create_artist(request: Request, artist: ArtistModel):
    db = request.app.state.db
    art_dict = artist.model_dump()
    if not art_dict.get("artistId"):
        art_dict["artistId"] = art_dict["id"]
    await db.artists.insert_one(art_dict)
    art_dict.pop("_id", None)
    return {"success": True, "message": "Artist created", "data": art_dict}

@admin_router.put("/artists/{art_id}")
async def update_artist(request: Request, art_id: str, artist: dict):
    db = request.app.state.db
    artist.pop("_id", None)
    artist.pop("id", None)
    
    result = await db.artists.update_one({"id": art_id}, {"$set": artist})
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Artist not found")
    
    updated = await db.artists.find_one({"id": art_id}, {"_id": 0})
    return {"success": True, "message": "Artist updated", "data": updated}

@admin_router.delete("/artists/{art_id}")
async def delete_artist(request: Request, art_id: str):
    db = request.app.state.db
    result = await db.artists.delete_one({"id": art_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Artist not found")
    return {"success": True, "message": "Artist deleted"}

# --- Upload Routes ---
@admin_router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    try:
        ext = file.filename.split('.')[-1]
        filename = f"{uuid.uuid4()}.{ext}"
        filepath = os.path.join("uploads", "artists", filename)
        
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        url = f"/uploads/artists/{filename}"
        return {"success": True, "url": url}
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to upload image")

@admin_router.post("/upload/multiple")
async def upload_multiple_images(files: list[UploadFile] = File(...)):
    try:
        urls = []
        for file in files:
            ext = file.filename.split('.')[-1]
            filename = f"{uuid.uuid4()}.{ext}"
            filepath = os.path.join("uploads", "artists", filename)
            
            with open(filepath, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            urls.append(f"/uploads/artists/{filename}")
            
        return {"success": True, "urls": urls}
    except Exception as e:
        logger.error(f"Multiple upload error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to upload images")

# --- Trending Routes ---
class TrendingModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order: int
    image: Optional[str] = None
    title: str
    category: str
    price: Optional[str] = None
    status: str = "Visible"

@admin_router.get("/trending")
async def get_all_trending(request: Request):
    db = request.app.state.db
    trending = await db.trending_activities.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return {"success": True, "data": trending}

@admin_router.post("/trending")
async def add_trending(request: Request, item: TrendingModel):
    db = request.app.state.db
    item_dict = item.model_dump()
    await db.trending_activities.insert_one(item_dict)
    item_dict.pop("_id", None)
    return {"success": True, "message": "Trending activity added", "data": item_dict}

@admin_router.delete("/trending/{trend_id}")
async def delete_trending(request: Request, trend_id: str):
    db = request.app.state.db
    result = await db.trending_activities.delete_one({"id": trend_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trending activity not found")
    return {"success": True, "message": "Trending activity removed"}

# --- Offers Routes ---
class OfferModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order: int = 0
    image: Optional[str] = None
    title: str
    category: Optional[str] = None
    price: Optional[str] = None
    discount_price: Optional[str] = None
    status: str = "Visible"

@admin_router.get("/offers")
async def get_all_offers(request: Request):
    db = request.app.state.db
    offers = await db.offers.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    return {"success": True, "data": offers}

@admin_router.post("/offers")
async def add_offer(request: Request, item: OfferModel):
    db = request.app.state.db
    item_dict = item.model_dump()
    await db.offers.insert_one(item_dict)
    item_dict.pop("_id", None)
    return {"success": True, "message": "Offer added", "data": item_dict}

@admin_router.delete("/offers/{offer_id}")
async def delete_offer(request: Request, offer_id: str):
    db = request.app.state.db
    result = await db.offers.delete_one({"id": offer_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Offer not found")
    return {"success": True, "message": "Offer removed"}

# --- Bookings Routes ---
@admin_router.get("/bookings")
async def get_admin_bookings(request: Request):
    db = request.app.state.db
    # Fetch all bookings with all fields, sorted by newest first
    bookings = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    # Convert ISO timestamps back to readable string or keep as is
    return {"success": True, "data": bookings}

@admin_router.put("/bookings/{booking_id}")
async def update_booking_status(request: Request, booking_id: str, payload: dict):
    db = request.app.state.db
    status = payload.get("status")
    if not status:
        raise HTTPException(status_code=400, detail="Status is required")
        
    result = await db.bookings.update_one(
        {"id": booking_id}, 
        {"$set": {"status": status}}
    )
    
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    return {"success": True, "message": f"Booking status updated to {status}"}

# --- Reviews Routes ---
@admin_router.get("/reviews")
async def get_admin_reviews(request: Request):
    db = request.app.state.db
    # Fetch all reviews sorted by newest first
    reviews = await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return {"success": True, "data": reviews}

@admin_router.put("/reviews/{review_id}")
async def update_review_status(request: Request, review_id: str, payload: dict):
    db = request.app.state.db
    status = payload.get("status")
    if not status or status not in ["pending", "approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    from datetime import datetime, timezone
    update_data = {"status": status}
    if status == "approved":
        update_data["approved_at"] = datetime.now(timezone.utc).isoformat()
        
    result = await db.reviews.update_one(
        {"id": review_id}, 
        {"$set": update_data}
    )
    
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
        
    return {"success": True, "message": f"Review status updated to {status}"}

@admin_router.delete("/reviews/{review_id}")
async def delete_review(request: Request, review_id: str):
    db = request.app.state.db
    result = await db.reviews.delete_one({"id": review_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
        
    return {"success": True, "message": "Review deleted successfully"}

# --- Stats Routes ---
@admin_router.get("/stats")
async def get_dashboard_stats(request: Request):
    db = request.app.state.db
    
    try:
        total_activities = await db.activities.count_documents({})
        total_artists = await db.artists.count_documents({})
        total_categories = await db.categories.count_documents({})
        pending_bookings = await db.bookings.count_documents({
            "$or": [
                {"status": "Pending"},
                {"status": {"$exists": False}},
                {"status": None}
            ]
        })
        
        return {
            "success": True,
            "data": {
                "total_activities": total_activities,
                "total_artists": total_artists,
                "total_categories": total_categories,
                "pending_bookings": pending_bookings
            }
        }
    except Exception as e:
        logger.error(f"Error fetching stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch statistics")
