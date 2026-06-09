from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks, Depends, Request
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone
from models import BookingRequest, BookingResponse, Booking
from email_service import email_service

from public_routes import public_router
from reviews_routes import reviews_router
from admin_routes import admin_router, auth_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(skip: int = 0, limit: int = 50):
    """
    Get status checks with pagination
    Args:
        skip: Number of records to skip (default: 0)
        limit: Maximum number of records to return (default: 50, max: 100)
    """
    # Limit maximum records per request
    limit = min(limit, 100)
    
    # Fetch with pagination and field projection
    status_checks = await db.status_checks.find(
        {},
        {"_id": 0, "id": 1, "client_name": 1, "timestamp": 1}
    ).skip(skip).limit(limit).to_list(limit)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

@api_router.post("/bookings", response_model=BookingResponse)
async def create_booking(booking_request: BookingRequest, background_tasks: BackgroundTasks):
    """
    Create a new booking and send email notification
    """
    try:
        # Create booking object
        booking = Booking(
            name=booking_request.name,
            phone=booking_request.phone,
            email=booking_request.email,
            activity=booking_request.activity,
            category=booking_request.category,
            service=booking_request.service,
            activity_type=booking_request.activity_type,
            date=booking_request.date,
            time=booking_request.time,
            duration=booking_request.duration,
            address=booking_request.address,
            location_link=booking_request.location_link,
            price=booking_request.price,
            message=booking_request.message
        )
        
        # Save to database
        booking_dict = booking.model_dump()
        booking_dict['created_at'] = booking_dict['created_at'].isoformat()
        result = await db.bookings.insert_one(booking_dict)
        
        logger.info(f"Booking created: {booking.id} for {booking.name}")
        
        # Prepare email data
        email_data = {
            'name': booking.name,
            'phone': booking.phone,
            'email': booking.email or 'Not provided',
            'activity': booking.activity,
            'date': booking.date,
            'time': booking.time,
            'duration': booking.duration or 'Not specified',
            'address': booking.address or 'Not provided',
            'location_link': booking.location_link or 'Not provided',
            'price': booking.price or 'Not specified',
            'message': booking.message
        }
        
        # Send email in background
        background_tasks.add_task(email_service.send_booking_email, email_data)
        
        return BookingResponse(
            success=True,
            message="Your booking request has been submitted successfully. We will contact you soon.",
            booking_id=booking.id
        )
        
    except Exception as e:
        logger.error(f"Error creating booking: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to process booking. Please try again later."
        )

@api_router.get("/bookings", response_model=List[Booking])
async def get_all_bookings(skip: int = 0, limit: int = 50):
    """
    Get all bookings with pagination (for admin panel - add authentication in production)
    Args:
        skip: Number of records to skip (default: 0)
        limit: Maximum number of records to return (default: 50, max: 100)
    """
    try:
        # Limit maximum records per request
        limit = min(limit, 100)
        
        # Fetch with pagination and field projection
        bookings = await db.bookings.find(
            {},
            {
                "_id": 0,
                "id": 1,
                "name": 1,
                "phone": 1,
                "email": 1,
                "activity": 1,
                "date": 1,
                "time": 1,
                "price": 1,
                "status": 1,
                "created_at": 1
            }
        ).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
        
        # Convert ISO timestamps back to datetime
        for booking in bookings:
            if isinstance(booking['created_at'], str):
                booking['created_at'] = datetime.fromisoformat(booking['created_at'])
        return bookings
    except Exception as e:
        logger.error(f"Error fetching bookings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch bookings")

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str):
    """
    Get a specific booking by ID
    """
    try:
        booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        if isinstance(booking['created_at'], str):
            booking['created_at'] = datetime.fromisoformat(booking['created_at'])
        return booking
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch booking")



app.include_router(api_router)

app.include_router(public_router)
app.include_router(reviews_router)
app.include_router(auth_router)
app.include_router(admin_router)
# app.include_router(bookings_router)  # Disabled - using built-in routes in api_router

# Make db accessible to routes via app state
@app.on_event("startup")
async def startup_db():
    app.state.db = db
    
    # Ensure uploads directory exists
    os.makedirs(ROOT_DIR / "uploads" / "artists", exist_ok=True)
    
    # Create default owner if no admins exist
    admin_count = await db.admin_users.count_documents({})
    if admin_count == 0:
        import auth
        from models import AdminUserModel
        default_admin = AdminUserModel(
            email="admin@thecircle.com",
            password_hash=auth.get_password_hash("password123"),
            name="Master Admin",
            role="owner"
        )
        doc = default_admin.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.admin_users.insert_one(doc)
        logger.info("Default owner account created: admin@thecircle.com / password123")

app.mount("/uploads", StaticFiles(directory=ROOT_DIR / "uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()