from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
import uuid

class BookingRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Client full name")
    phone: str = Field(..., min_length=10, max_length=15, description="Contact phone number")
    email: Optional[EmailStr] = Field(None, description="Client email address")
    activity: str = Field(..., description="Selected activity/service")
    category: Optional[str] = Field(None, description="Service category (e.g., Creative & Art Activities)")
    service: Optional[str] = Field(None, description="Parent service (e.g., Caricature Artist)")
    activity_type: Optional[str] = Field(None, description="Specific type/variant (e.g., Mini Caricature)")
    date: str = Field(..., description="Event date")
    time: str = Field(..., description="Event time")
    duration: Optional[str] = Field(None, max_length=100, description="Event duration")
    address: Optional[str] = Field(None, max_length=500, description="Full event address")
    location_link: Optional[str] = Field(None, max_length=500, description="Google Maps or location link")
    price: Optional[str] = Field(None, description="Service price")
    message: Optional[str] = Field(None, max_length=500, description="Additional details or special requirements")
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "Rajesh Kumar",
                "phone": "+91 9876543210",
                "email": "rajesh@example.com",
                "activity": "Face Tattoo - Rajesh Kumar",
                "date": "2025-04-15",
                "time": "14:30",
                "duration": "2 hours",
                "address": "123 MG Road, Koramangala, Bangalore, Karnataka - 560034",
                "location_link": "https://maps.google.com/?q=12.9352,77.6245",
                "price": "₹999",
                "message": "Need service for a birthday party"
            }
        }

class BookingResponse(BaseModel):
    success: bool
    message: str
    booking_id: Optional[str] = None
    
class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    activity: str
    category: Optional[str] = None
    service: Optional[str] = None
    activity_type: Optional[str] = None
    date: str
    time: str
    duration: Optional[str] = None
    address: Optional[str] = None
    location_link: Optional[str] = None
    price: Optional[str] = None
    message: Optional[str] = None
    status: str = Field(default="pending")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "name": "Rajesh Kumar",
                "phone": "+91 9876543210",
                "email": "rajesh@example.com",
                "activity": "Face Tattoo",
                "date": "2025-04-15",
                "time": "14:30",
                "duration": "2 hours",
                "address": "123 MG Road, Bangalore",
                "location_link": "https://maps.google.com/?q=12.9352,77.6245",
                "price": "₹999",
                "status": "pending",
                "created_at": "2025-03-27T10:30:00"
            }
        }

class AdminUserModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    password_hash: str
    name: str = "Admin"
    role: str = "staff" # 'owner' or 'staff'
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
