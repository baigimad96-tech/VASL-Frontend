import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import CursorGlitter from "./components/CursorGlitter.jsx";
import BackendWakeupScreen from "./components/BackendWakeupScreen.jsx";
import PageLayout from "./components/PageLayout.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AddressPage from "./pages/AddressPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import InstagramPage from "./pages/InstagramPage.jsx";
import EnquiriesPage from "./pages/EnquiriesPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import OutletsPage from "./pages/OutletsPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ReviewsPage from "./pages/ReviewsPage.jsx";

function SignedInRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="auth-loading">Checking your account…</p>;
  if (!user) {
    return <Navigate replace state={{ from: { pathname: "/enquiries" } }} to="/login" />;
  }
  return children;
}

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="auth-loading">Checking your account…</p>;
  if (!user) {
    return <Navigate replace state={{ from: { pathname: "/dashboard" } }} to="/login" />;
  }
  if (!user.is_staff) return <Navigate replace to="/" />;
  return <AdminDashboard />;
}

export default function App() {
  return (
    <>
      <BackendWakeupScreen />
      <CursorGlitter />
      <Routes>
        <Route element={<PageLayout />}>
          <Route element={<HomePage />} path="/" />
          <Route element={<AboutPage />} path="/about" />
          <Route element={<OutletsPage />} path="/outlets" />
          <Route element={<AddressPage />} path="/address" />
          <Route element={<ContactPage />} path="/contact" />
          <Route element={<InstagramPage />} path="/instagram" />
          <Route element={<ReviewsPage />} path="/reviews" />
          <Route
            element={
              <SignedInRoute>
                <EnquiriesPage />
              </SignedInRoute>
            }
            path="/enquiries"
          />
          <Route element={<AuthPage mode="login" />} path="/login" />
          <Route element={<AuthPage mode="signup" />} path="/signup" />
          <Route element={<AdminRoute />} path="/dashboard" />
          <Route
            element={<Navigate replace to="/outlets" />}
            path="/collections"
          />
          <Route element={<NotFoundPage />} path="*" />
        </Route>
      </Routes>
    </>
  );
}
