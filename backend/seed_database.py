"""
Database seeding script to migrate mock.js data to MongoDB
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone
from auth import hash_password

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Mock data migration
async def seed_database():
    """Seed database with initial data"""
    print("🌱 Starting database seeding...")
    
    # 1. Create Admin User
    print("Creating admin user...")
    admin_exists = await db.users.find_one({"email": os.environ['ADMIN_EMAIL']})
    if not admin_exists:
        admin_user = {
            "id": "admin-001",
            "email": os.environ['ADMIN_EMAIL'],
            "password_hash": hash_password(os.environ['ADMIN_PASSWORD']),
            "role": "admin",
            "name": "Admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        print(f"✅ Admin user created: {os.environ['ADMIN_EMAIL']}")
    else:
        print("ℹ️  Admin user already exists")
    
    # 2. Seed Main Categories
    print("Seeding main categories...")
    main_categories = [
        {"id": "cat-1", "name": "Creative & Art Activities", "icon": "Palette", "type": "main"},
        {"id": "cat-2", "name": "Fun Activities & Stalls", "icon": "PartyPopper", "type": "main"},
        {"id": "cat-3", "name": "Beauty & Fashion", "icon": "Sparkles", "type": "main"},
        {"id": "cat-4", "name": "Decoration & Setup", "icon": "Home", "type": "main"},
    ]
    
    for category in main_categories:
        exists = await db.categories.find_one({"id": category["id"]})
        if not exists:
            await db.categories.insert_one(category)
    print(f"✅ {len(main_categories)} main categories seeded")
    
    # 3. Seed See All Categories
    print("Seeding see-all categories...")
    see_all_categories = [
        {"id": "cat-sa-1", "name": "Entertainment & Performers", "icon": "Music", "type": "see_all"},
        {"id": "cat-sa-2", "name": "Printing & Customization", "icon": "Printer", "type": "see_all"},
        {"id": "cat-sa-3", "name": "Mascot & Characters", "icon": "Drama", "type": "see_all"},
        {"id": "cat-sa-4", "name": "Photography & Videography", "icon": "Camera", "type": "see_all"},
        {"id": "cat-sa-5", "name": "Food & Catering", "icon": "Utensils", "type": "see_all"},
        {"id": "cat-sa-6", "name": "Corporate & Special Activities", "icon": "Briefcase", "type": "see_all"},
    ]
    
    for category in see_all_categories:
        exists = await db.categories.find_one({"id": category["id"]})
        if not exists:
            await db.categories.insert_one(category)
    print(f"✅ {len(see_all_categories)} see-all categories seeded")
    
    # 4. Seed Activities/Services
    print("Seeding activities...")
    activities = [
        {
            "id": "act-1",
            "title": "Caricature Artist",
            "image": "https://customer-assets.emergentagent.com/job_premium-events-54/artifacts/rnt7o6lx_20260228_183020.jpg",
            "price": "₹2,999",
            "rating": 4.8,
            "reviews": 156,
            "description": "Professional caricature artist for your events",
            "category": "Creative & Art Activities"
        },
        {
            "id": "act-2",
            "title": "Mehndi Artist",
            "image": "https://images.unsplash.com/photo-1533939361134-4135bbb3658c",
            "price": "₹1,999",
            "rating": 4.9,
            "reviews": 234,
            "description": "Beautiful traditional and modern mehndi designs",
            "category": "Beauty & Fashion"
        },
        {
            "id": "act-3",
            "title": "Nail Art",
            "image": "https://images.unsplash.com/photo-1604654894610-df63bc536371",
            "price": "₹999",
            "rating": 4.7,
            "reviews": 89,
            "description": "Trendy nail art designs for all occasions",
            "category": "Beauty & Fashion"
        },
        {
            "id": "act-4",
            "title": "Party Host & Anchor",
            "image": "https://images.unsplash.com/photo-1758267928043-75fe880578db",
            "price": "₹4,999",
            "rating": 4.9,
            "reviews": 178,
            "description": "Energetic hosts to make your event memorable",
            "category": "Entertainment & Performers"
        },
        {
            "id": "act-5",
            "title": "Tattoo Artist",
            "image": "https://images.pexels.com/photos/4649282/pexels-photo-4649282.jpeg",
            "price": "₹1,499",
            "rating": 4.6,
            "reviews": 92,
            "description": "Temporary and permanent tattoo services",
            "category": "Creative & Art Activities"
        },
        {
            "id": "act-6",
            "title": "Games & Activities",
            "image": "https://images.pexels.com/photos/2643556/pexels-photo-2643556.jpeg",
            "price": "₹3,499",
            "rating": 4.8,
            "reviews": 145,
            "description": "Fun games and activities for all age groups",
            "category": "Fun Activities & Stalls"
        },
        {
            "id": "act-7",
            "title": "Professional Singer",
            "image": "https://images.pexels.com/photos/5871915/pexels-photo-5871915.jpeg",
            "price": "₹7,999",
            "rating": 4.9,
            "reviews": 203,
            "description": "Melodious voices for your special occasions",
            "category": "Entertainment & Performers"
        },
        {
            "id": "act-8",
            "title": "Magician",
            "image": "https://images.unsplash.com/photo-1768508949670-283741e13a7c",
            "price": "₹5,499",
            "rating": 4.7,
            "reviews": 167,
            "description": "Mind-blowing magic shows for entertainment",
            "category": "Entertainment & Performers"
        }
    ]
    
    for activity in activities:
        exists = await db.activities.find_one({"id": activity["id"]})
        if not exists:
            await db.activities.insert_one(activity)
    print(f"✅ {len(activities)} activities seeded")
    
    # 5. Seed Artists/Portfolios
    print("Seeding artists...")
    artists = [
        {
            "id": "artist-1",
            "artistId": "TCE-001",
            "artistName": "Rajesh Kumar",
            "category": "Face Tattoo Artist",
            "bio": "Fine Arts Graduate with specialization in children's face painting. Certified from National Face Painting Academy.",
            "qualification": "Fine Arts Graduate, NFPA Certified",
            "experience": "5+ years",
            "rating": 4.9,
            "reviews": 234,
            "price": "₹999",
            "profileImage": "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
            "gallery": [
                "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
                "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
                "https://images.unsplash.com/photo-1603006905003-be475563bc59"
            ],
            "specialities": ["Kids Face Art", "Character Designs", "Festival Themes"]
        },
        {
            "id": "artist-2",
            "artistId": "TCE-002",
            "artistName": "Priya Singh",
            "category": "Face Tattoo Artist",
            "bio": "Passionate face painting artist specializing in festival and celebration designs.",
            "qualification": "Diploma in Visual Arts",
            "experience": "4+ years",
            "rating": 4.8,
            "reviews": 189,
            "price": "₹899",
            "profileImage": "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
            "gallery": [
                "https://images.pexels.com/photos/1476321/pexles-photo-1476321.jpeg",
                "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f"
            ],
            "specialities": ["Festival Face Paint", "Floral Designs", "Tribal Patterns"]
        },
        {
            "id": "artist-3",
            "artistId": "TCE-004",
            "artistName": "Neha Patel",
            "category": "Hand Tattoo Artist",
            "bio": "Professional temporary tattoo artist with mastery in hand art designs.",
            "qualification": "Certified Tattoo Artist, ITAA Member",
            "experience": "6+ years",
            "rating": 4.9,
            "reviews": 298,
            "price": "₹1,299",
            "profileImage": "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
            "gallery": [
                "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
                "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg"
            ],
            "specialities": ["Temporary Hand Art", "Geometric Patterns", "Traditional Designs"]
        }
    ]
    
    for artist in artists:
        exists = await db.artists.find_one({"id": artist["id"]})
        if not exists:
            await db.artists.insert_one(artist)
    print(f"✅ {len(artists)} artists seeded")
    
    # 6. Seed Site Content
    print("Seeding site content...")
    site_content = {
        "id": "content-main",
        "hero": {
            "title": "PHOTOGRAPHY",
            "subtitle": "Capture Your Special Moments",
            "buttonText": "Explore Services"
        },
        "about": {
            "founderName": "Dev R. Chauhan",
            "experience": "5+",
            "description": "The Circle Event is your one-stop destination for all event entertainment needs. Founded by Dev R. Chauhan, with over 5 years of experience in the event industry, we connect talented artists and entertainers with clients looking to make their events unforgettable."
        },
        "contact": {
            "phone": "+91 98765 43210",
            "email": "devchauhan2999@gmail.com",
            "whatsapp": "+91 98765 43210"
        }
    }
    
    exists = await db.site_content.find_one({"id": "content-main"})
    if not exists:
        await db.site_content.insert_one(site_content)
        print("✅ Site content seeded")
    else:
        print("ℹ️  Site content already exists")
    
    # 7. Seed Reviews
    print("Seeding reviews...")
    reviews = [
        {
            "id": "rev-1",
            "name": "Priya Sharma",
            "rating": 5,
            "date": "2 days ago",
            "comment": "Booked a mehndi artist for my sister's wedding. Absolutely beautiful work! Very professional and on time.",
            "avatar": "PS"
        },
        {
            "id": "rev-2",
            "name": "Rahul Verma",
            "rating": 5,
            "date": "1 week ago",
            "comment": "The photography service was outstanding. Captured all the special moments perfectly. Highly recommend!",
            "avatar": "RV"
        },
        {
            "id": "rev-3",
            "name": "Anita Desai",
            "rating": 4,
            "date": "2 weeks ago",
            "comment": "Great experience with the party anchor. Kids loved the games and entertainment. Will book again!",
            "avatar": "AD"
        }
    ]
    
    for review in reviews:
        exists = await db.reviews.find_one({"id": review["id"]})
        if not exists:
            await db.reviews.insert_one(review)
    print(f"✅ {len(reviews)} reviews seeded")
    
    print("✅ Database seeding completed successfully!")
    print("\n📊 Summary:")
    print(f"   - Admin user: {os.environ['ADMIN_EMAIL']}")
    print(f"   - Categories: {len(main_categories) + len(see_all_categories)}")
    print(f"   - Activities: {len(activities)}")
    print(f"   - Artists: {len(artists)}")
    print(f"   - Reviews: {len(reviews)}")

if __name__ == "__main__":
    asyncio.run(seed_database())
    client.close()
