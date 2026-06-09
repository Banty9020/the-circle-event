// Mock data for The Circle Event website

export const mainCategories = [
  { id: 1, name: "Creative & Art Activities", icon: "Palette" },
  { id: 2, name: "Fun Activities & Stalls", icon: "PartyPopper" },
  { id: 3, name: "Beauty & Fashion", icon: "Sparkles" },
  { id: 4, name: "Decoration & Setup", icon: "Home" },
];

export const categories = [
  { id: 1, name: "Tattoo", icon: "Brush" },
  { id: 2, name: "Mehndi", icon: "Sparkles" },
  { id: 3, name: "Caricature", icon: "Palette" },
  { id: 4, name: "Nail Art", icon: "Hand" },
  { id: 5, name: "Photography", icon: "Camera" },
  { id: 6, name: "Games", icon: "Gamepad2" },
  { id: 7, name: "Anchor", icon: "Mic2" },
  { id: 8, name: "Magician", icon: "Wand2" },
  { id: 9, name: "Singer", icon: "Music" },
  { id: 10, name: "Balloon Decoration", icon: "PartyPopper" },
];

export const additionalCategories = [
  { id: 11, name: "Bangle Making", icon: "Circle" },
  { id: 12, name: "Slime Making", icon: "Droplets" },
  { id: 13, name: "One Minute Game", icon: "Clock" },
  { id: 14, name: "Kite Making", icon: "Wind" },
  { id: 15, name: "T-Shirt Painting", icon: "Shirt" },
];

export const allCategories = [...categories, ...additionalCategories];

// New categories for "See All" section
export const seeAllCategories = [
  { id: 1, name: "Entertainment & Performers", icon: "Music" },
  { id: 2, name: "Printing & Customization", icon: "Printer" },
  { id: 3, name: "Mascot & Characters", icon: "Drama" },
  { id: 4, name: "Photography & Videography", icon: "Camera" },
  { id: 5, name: "Food & Catering", icon: "Utensils" },
  { id: 6, name: "Corporate & Special Activities", icon: "Briefcase" }
];

export const trendingActivities = [
  {
    id: 1,
    title: "Caricature Artist",
    image: "https://customer-assets.emergentagent.com/job_premium-events-54/artifacts/rnt7o6lx_20260228_183020.jpg",
    price: "₹2,999",
    rating: 4.8,
    reviews: 156,
    description: "Professional caricature artist for your events"
  },
  {
    id: 2,
    title: "Mehndi Artist",
    image: "https://images.unsplash.com/photo-1533939361134-4135bbb3658c",
    price: "₹1,999",
    rating: 4.9,
    reviews: 234,
    description: "Beautiful traditional and modern mehndi designs"
  },
  {
    id: 3,
    title: "Nail Art",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371",
    price: "₹999",
    rating: 4.7,
    reviews: 89,
    description: "Trendy nail art designs for all occasions"
  },
  {
    id: 4,
    title: "Party Host & Anchor",
    image: "https://images.unsplash.com/photo-1758267928043-75fe880578db",
    price: "₹4,999",
    rating: 4.9,
    reviews: 178,
    description: "Energetic hosts to make your event memorable"
  }
];

export const reviews = [
  {
    id: 1,
    name: "Priya Sharma",
    rating: 5,
    date: "2 days ago",
    comment: "Booked a mehndi artist for my sister's wedding. Absolutely beautiful work! Very professional and on time.",
    avatar: "PS"
  },
  {
    id: 2,
    name: "Rahul Verma",
    rating: 5,
    date: "1 week ago",
    comment: "The photography service was outstanding. Captured all the special moments perfectly. Highly recommend!",
    avatar: "RV"
  },
  {
    id: 3,
    name: "Anita Desai",
    rating: 4,
    date: "2 weeks ago",
    comment: "Great experience with the party anchor. Kids loved the games and entertainment. Will book again!",
    avatar: "AD"
  },
  {
    id: 4,
    name: "Vikram Singh",
    rating: 5,
    date: "3 weeks ago",
    comment: "Professional service from start to finish. The caricature artist was a huge hit at our corporate event!",
    avatar: "VS"
  },
  {
    id: 5,
    name: "Sneha Patel",
    rating: 5,
    date: "1 month ago",
    comment: "Amazing balloon decoration service! Transformed our venue beautifully. Worth every penny.",
    avatar: "SP"
  }
];

export const ratingDistribution = [
  { stars: 5, percentage: 78, count: 624 },
  { stars: 4, percentage: 15, count: 120 },
  { stars: 3, percentage: 5, count: 40 },
  { stars: 2, percentage: 1, count: 8 },
  { stars: 1, percentage: 1, count: 8 }
];

export const aboutData = {
  founderName: "Dev R. Chauhan",
  experience: "5+",
  description: "The Circle Event is your one-stop destination for all event entertainment needs. Founded by Dev R. Chauhan, with over 5 years of experience in the event industry, we connect talented artists and entertainers with clients looking to make their events unforgettable. From weddings to corporate events, we've got you covered!",
  achievements: [
    { label: "Events Completed", value: "500+" },
    { label: "Happy Clients", value: "1000+" },
    { label: "Professional Artists", value: "200+" }
  ]
};

export const allActivities = [
  ...trendingActivities,
  {
    id: 5,
    title: "Tattoo Artist",
    image: "https://images.pexels.com/photos/4649282/pexels-photo-4649282.jpeg",
    price: "₹1,499",
    rating: 4.6,
    reviews: 92,
    description: "Temporary and permanent tattoo services"
  },
  {
    id: 6,
    title: "Games & Activities",
    image: "https://images.pexels.com/photos/2643556/pexels-photo-2643556.jpeg",
    price: "₹3,499",
    rating: 4.8,
    reviews: 145,
    description: "Fun games and activities for all age groups"
  },
  {
    id: 7,
    title: "Professional Singer",
    image: "https://images.pexels.com/photos/5871915/pexels-photo-5871915.jpeg",
    price: "₹7,999",
    rating: 4.9,
    reviews: 203,
    description: "Melodious voices for your special occasions"
  },
  {
    id: 8,
    title: "Magician",
    image: "https://images.unsplash.com/photo-1768508949670-283741e13a7c",
    price: "₹5,499",
    rating: 4.7,
    reviews: 167,
    description: "Mind-blowing magic shows for entertainment"
  }
];

// Category-specific services data
// Artist Portfolio Data
export const artistPortfolios = {
  1: {
    artistId: "TCE-001",
    artistName: "Rajesh Kumar",
    category: "Face Tattoo Artist",
    bio: "Fine Arts Graduate with specialization in children's face painting. Certified from National Face Painting Academy. Known for creative and safe designs that bring smiles to kids' faces.",
    qualification: "Fine Arts Graduate, NFPA Certified",
    experience: "5+ years",
    rating: 4.9,
    reviews: 234,
    price: "₹999",
    profileImage: "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
    gallery: [
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
      "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
      "https://images.unsplash.com/photo-1603006905003-be475563bc59",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg"
    ],
    specialities: ["Kids Face Art", "Character Designs", "Festival Themes"]
  },
  2: {
    artistId: "TCE-002",
    artistName: "Priya Singh",
    category: "Face Tattoo Artist",
    bio: "Passionate face painting artist specializing in festival and celebration designs. Trained in traditional and modern face art techniques with focus on vibrant colors and intricate patterns.",
    qualification: "Diploma in Visual Arts",
    experience: "4+ years",
    rating: 4.8,
    reviews: 189,
    price: "₹899",
    profileImage: "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
    gallery: [
      "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
      "https://images.unsplash.com/photo-1603006905003-be475563bc59",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg"
    ],
    specialities: ["Festival Face Paint", "Floral Designs", "Tribal Patterns"]
  },
  3: {
    artistId: "TCE-003",
    artistName: "Amit Sharma",
    category: "Face Tattoo Artist",
    bio: "Creative face artist with expertise in unique and contemporary designs. Specializes in creating Instagram-worthy face art for parties and events. Uses only premium quality, skin-safe materials.",
    qualification: "Bachelor of Fine Arts",
    experience: "3+ years",
    rating: 4.7,
    reviews: 156,
    price: "₹799",
    profileImage: "https://images.unsplash.com/photo-1603006905003-be475563bc59",
    gallery: [
      "https://images.unsplash.com/photo-1603006905003-be475563bc59",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
      "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg"
    ],
    specialities: ["Creative Designs", "Modern Art", "Party Themes"]
  },
  4: {
    artistId: "TCE-004",
    artistName: "Neha Patel",
    category: "Hand Tattoo Artist",
    bio: "Professional temporary tattoo artist with mastery in hand art designs. Experienced in creating beautiful, long-lasting temporary tattoos for all occasions. Member of Indian Tattoo Artists Association.",
    qualification: "Certified Tattoo Artist, ITAA Member",
    experience: "6+ years",
    rating: 4.9,
    reviews: 298,
    price: "₹1,299",
    profileImage: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
    gallery: [
      "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg",
      "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d",
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937"
    ],
    specialities: ["Temporary Hand Art", "Geometric Patterns", "Traditional Designs"]
  },
  5: {
    artistId: "TCE-005",
    artistName: "Vikram Joshi",
    category: "Hand Tattoo Artist",
    bio: "Contemporary hand tattoo specialist known for modern and minimalist designs. Focuses on creating trendy temporary tattoos that make a statement. Featured in multiple event magazines.",
    qualification: "Professional Tattoo Artist Certification",
    experience: "5+ years",
    rating: 4.8,
    reviews: 245,
    price: "₹1,199",
    profileImage: "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg",
    gallery: [
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg",
      "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
      "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f"
    ],
    specialities: ["Modern Designs", "Minimalist Art", "Custom Patterns"]
  },
  6: {
    artistId: "TCE-006",
    artistName: "Sneha Reddy",
    category: "Hand Tattoo Artist",
    bio: "Elegant hand tattoo artist specializing in sophisticated and delicate designs. Perfect for weddings, parties, and special occasions. Known for attention to detail and personalized service.",
    qualification: "Fine Arts Diploma, Tattoo Artist Certificate",
    experience: "4+ years",
    rating: 4.7,
    reviews: 187,
    price: "₹999",
    profileImage: "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d",
    gallery: [
      "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d",
      "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
      "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg",
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
      "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
      "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg"
    ],
    specialities: ["Elegant Patterns", "Wedding Designs", "Delicate Art"]
  }
};

export const categoryServices = {
  Tattoo: {
    subCategories: [
      { id: 1, name: "Face Tattoo", icon: "Smile" },
      { id: 2, name: "Hand Tattoo", icon: "Hand" },
      { id: 3, name: "Glitter Tattoo", icon: "Sparkles" }
    ],
    services: {
      "Face Tattoo": [
        {
          id: 1,
          artistName: "Rajesh Kumar",
          image: "https://images.unsplash.com/photo-1565058379802-bbe93b2f703f",
          rating: 4.9,
          reviews: 234,
          price: "₹999",
          speciality: "Kids Face Art",
          experience: "5+ years"
        },
        {
          id: 2,
          artistName: "Priya Singh",
          image: "https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg",
          rating: 4.8,
          reviews: 189,
          price: "₹899",
          speciality: "Festival Face Paint",
          experience: "4+ years"
        },
        {
          id: 3,
          artistName: "Amit Sharma",
          image: "https://images.unsplash.com/photo-1603006905003-be475563bc59",
          rating: 4.7,
          reviews: 156,
          price: "₹799",
          speciality: "Creative Designs",
          experience: "3+ years"
        }
      ],
      "Hand Tattoo": [
        {
          id: 4,
          artistName: "Neha Patel",
          image: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28",
          rating: 4.9,
          reviews: 298,
          price: "₹1,299",
          speciality: "Temporary Hand Art",
          experience: "6+ years"
        },
        {
          id: 5,
          artistName: "Vikram Joshi",
          image: "https://images.pexels.com/photos/1624627/pexels-photo-1624627.jpeg",
          rating: 4.8,
          reviews: 245,
          price: "₹1,199",
          speciality: "Modern Designs",
          experience: "5+ years"
        },
        {
          id: 6,
          artistName: "Sneha Reddy",
          image: "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d",
          rating: 4.7,
          reviews: 187,
          price: "₹999",
          speciality: "Elegant Patterns",
          experience: "4+ years"
        }
      ],
      "Glitter Tattoo": [
        {
          id: 7,
          artistName: "Kavita Mehta",
          image: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937",
          rating: 5.0,
          reviews: 312,
          price: "₹1,499",
          speciality: "Glitter & Shimmer",
          experience: "7+ years"
        },
        {
          id: 8,
          artistName: "Rahul Verma",
          image: "https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg",
          rating: 4.9,
          reviews: 267,
          price: "₹1,399",
          speciality: "Sparkle Designs",
          experience: "6+ years"
        },
        {
          id: 9,
          artistName: "Anjali Gupta",
          image: "https://images.unsplash.com/photo-1617330527154-0dd47b8bc882",
          rating: 4.8,
          reviews: 198,
          price: "₹1,199",
          speciality: "Party Glitter",
          experience: "5+ years"
        }
      ]
    }
  },
  Mehndi: {
    subCategories: [
      { id: 1, name: "Bridal Mehndi", icon: "Heart" },
      { id: 2, name: "Arabic Mehndi", icon: "Sparkles" },
      { id: 3, name: "Simple Mehndi", icon: "Leaf" }
    ],
    services: {
      "Bridal Mehndi": [
        {
          id: 10,
          artistName: "Meera Jain",
          image: "https://images.unsplash.com/photo-1533939361134-4135bbb3658c",
          rating: 5.0,
          reviews: 456,
          price: "₹5,999",
          speciality: "Intricate Bridal Art",
          experience: "10+ years"
        }
      ],
      "Arabic Mehndi": [
        {
          id: 11,
          artistName: "Fatima Khan",
          image: "https://images.pexels.com/photos/2643556/pexels-photo-2643556.jpeg",
          rating: 4.9,
          reviews: 389,
          price: "₹2,499",
          speciality: "Bold Arabic Patterns",
          experience: "8+ years"
        }
      ],
      "Simple Mehndi": [
        {
          id: 12,
          artistName: "Pooja Sharma",
          image: "https://images.unsplash.com/photo-1610484826917-0f101a7bf9ae",
          rating: 4.8,
          reviews: 234,
          price: "₹999",
          speciality: "Elegant Simple Designs",
          experience: "5+ years"
        }
      ]
    }
  },
  Photography: {
    subCategories: [
      { id: 1, name: "Wedding Photography", icon: "Camera" },
      { id: 2, name: "Event Photography", icon: "Video" },
      { id: 3, name: "Portrait Photography", icon: "User" }
    ],
    services: {
      "Wedding Photography": [
        {
          id: 13,
          artistName: "Arjun Photos",
          image: "https://images.pexels.com/photos/2788426/pexels-photo-2788426.jpeg",
          rating: 4.9,
          reviews: 567,
          price: "₹25,999",
          speciality: "Cinematic Weddings",
          experience: "12+ years"
        }
      ],
      "Event Photography": [
        {
          id: 14,
          artistName: "Vision Studio",
          image: "https://images.unsplash.com/photo-1612389930565-6975454dc7cc",
          rating: 4.8,
          reviews: 423,
          price: "₹15,999",
          speciality: "Corporate Events",
          experience: "9+ years"
        }
      ],
      "Portrait Photography": [
        {
          id: 15,
          artistName: "Classic Portraits",
          image: "https://images.pexels.com/photos/1616228/pexels-photo-1616228.jpeg",
          rating: 4.9,
          reviews: 345,
          price: "₹4,999",
          speciality: "Professional Portraits",
          experience: "7+ years"
        }
      ]
    }
  }
};
