import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { SiteContentProvider } from "./contexts/SiteContentContext";
import { Toaster } from "@/components/ui/sonner";
import { useEffect } from "react";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { SearchSection } from "@/components/SearchSection";
import { TrendingSection } from "@/components/TrendingSection";
import { OffersSection } from "@/components/OffersSection";
import { RatingsSection } from "@/components/RatingsSection";
import { AboutSection } from "@/components/AboutSection";
import { Footer } from "@/components/Footer";
import { CategoryPage } from "@/components/CategoryPage";
import { ServiceDetailPage } from "@/components/ServiceDetailPage";
import { AllActivitiesPage } from "@/components/AllActivitiesPage";
import { BookingPage } from "@/components/BookingPage";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { DashboardOverview } from "@/components/admin/DashboardOverview";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ManageStaff } from "@/components/admin/ManageStaff";
import { ManageCategories } from "@/components/admin/ManageCategories";
import { ManageServices } from "@/components/admin/ManageServices";
import { ManageSubServices } from "@/components/admin/ManageSubServices";
import { ManageGallery } from "@/components/admin/ManageGallery";
import { ManageContent } from "@/components/admin/ManageContent";
import { ManageArtists } from "@/components/admin/ManageArtists";
import { ManageBookings } from "@/components/admin/ManageBookings";
import { ManageTrending } from "@/components/admin/ManageTrending";
import { ManageOffers } from "@/components/admin/ManageOffers";
import { ManageReviews } from "@/components/admin/ManageReviews";
import { ManageSettings } from "@/components/admin/ManageSettings";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const HomePage = () => {
  return (
    <>
      <HeroSection />
      <SearchSection />
      <TrendingSection />
      <OffersSection />
      <RatingsSection />
      <AboutSection />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <SiteContentProvider>
        <BrowserRouter>
          <ScrollToTop />
        <div className="App">
          <Routes>
            {/* Admin Login Route */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Admin Routes - Protected */}
            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<DashboardOverview />} />
            <Route path="trending" element={<ManageTrending />} />
            <Route path="offers" element={<ManageOffers />} />
            <Route path="categories" element={<ManageCategories />} />
            <Route path="services" element={<ManageServices />} />
            <Route path="sub-services" element={<ManageSubServices />} />
            <Route path="gallery" element={<ManageGallery />} />
            <Route path="artists" element={<ManageArtists />} />
            <Route path="bookings" element={<ManageBookings />} />
            <Route path="reviews" element={<ManageReviews />} />
            <Route path="content" element={<ManageContent />} />
            <Route path="settings" element={<ManageSettings />} />
            <Route path="staff" element={<ManageStaff />} />
          </Route>
        </Route>

          {/* Public Routes - With Header/Footer */}
          <Route path="*" element={
            <>
              <Header />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/category/:categoryName" element={<CategoryPage />} />
                <Route path="/service/:serviceTypeId" element={<ServiceDetailPage />} />
                <Route path="/all-activities" element={<AllActivitiesPage />} />
                <Route path="/book-now" element={<BookingPage />} />
              </Routes>
              <Footer />
            </>
          } />
        </Routes>

        <a
          href="https://wa.me/919096762483?text=Hi%20there%2C%20I%20want%20to%20chat%20about%20your%20services"
          target="_blank"
          rel="noreferrer"
          className="whatsapp-float"
          aria-label="Chat on WhatsApp"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="whatsapp-icon"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.149-.672.15-.198.297-.768.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.173.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.672-1.611-.921-2.207-.242-.579-.487-.5-.672-.51-.173-.008-.372-.01-.571-.01-.198 0-.52.075-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.007-1.413.248-.694.248-1.289.173-1.414-.075-.124-.273-.198-.57-.347z" />
            <path d="M20.52 3.48A11.77 11.77 0 0 0 12.001.1C5.467.1.29 5.28.29 11.81c0 2.08.54 4.08 1.57 5.84L.1 23.9l6.54-1.72a11.72 11.72 0 0 0 5.36 1.37h.01c6.53 0 11.71-5.18 11.71-11.7 0-3.13-1.22-6.06-3.42-8.3Zm-8.52 17.15h-.01a9.55 9.55 0 0 1-4.86-1.32l-.35-.21-3.88 1.02 1.04-3.78-.23-.37a9.4 9.4 0 0 1-1.45-4.93c0-5.18 4.22-9.4 9.43-9.4 2.52 0 4.89.98 6.67 2.76a9.4 9.4 0 0 1 2.76 6.67c0 5.18-4.22 9.4-9.41 9.4Z" />
          </svg>
          <span className="sr-only">WhatsApp Chat</span>
        </a>

        <Toaster />
      </div>
        </BrowserRouter>
      </SiteContentProvider>
    </AuthProvider>
  );
}

export default App;
