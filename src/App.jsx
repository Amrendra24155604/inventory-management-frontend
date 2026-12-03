import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./lib/gsap.js";

import Header from "./components/Header/Header.jsx";
import Footer from "./components/Footer/Footer.jsx";
import { FloatingDock } from "./components/Floating-docs/Floating-docs.jsx";
import ShapeGrid from "./components/ShapeGrid/ShapeGrid.jsx";
import { RouteTransition } from "./components/Motion/RouteTransition.jsx";
import { Toaster } from "./components/ui/sonner.jsx";

import {
  Users,
  Package,
  ShoppingCart,
  ClipboardList,
  CheckCheck,
} from "lucide-react";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { getCachedUser, fetchCurrentUser } from "./utils/auth.js";

const LandingPage = lazy(() => import("./components/LandingPage/LandingPage.jsx"));
const Login = lazy(() => import("./components/Login/Login.jsx"));
const Register = lazy(() => import("./components/Register/Register.jsx"));
const CompleteProfile = lazy(() => import("./components/Profile/Profile.jsx"));
const MemberProfile = lazy(() => import("./components/MemberProfile/MemberProfile.jsx"));
const Teams = lazy(() => import("./components/Teams/Teams.jsx"));
const AdminRequestPage = lazy(() => import("./components/AdminRequestPage/AdminRequestPage.jsx"));
const AdminProductPage = lazy(() => import("./components/AdminProductList/AdminProductPage.jsx"));
const VerifyEmail = lazy(() => import("./components/verifyemail/VerifyEmail.jsx"));
const EmailVerified = lazy(() => import("./components/EmailVerified/EmailVerified.jsx"));
const AdminBorrowApproval = lazy(() => import("./components/BorrowApproval/BorrowApprovalPage.jsx"));
const BorrowList = lazy(() => import("./components/UserBorrowList/UserBorrowList.jsx"));
const Inventory = lazy(() => import("./components/Inventory/Inventory.jsx"));

const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.1,
  wheelMultiplier: 1,
  touchMultiplier: 1,
  syncTouch: false,
  anchors: true,
  stopInertiaOnNavigate: true,
};

function ScrollTriggerBridge() {
  useLenis(ScrollTrigger.update);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname, lenis]);

  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function AppShell({ user }) {
  const location = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    const tick = (time) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  const excludedPaths = ["/login", "/register"];
  const hideChrome = excludedPaths.includes(location.pathname);

  const dockItems = [
    { title: "Teams", href: "/teams", icon: <Users className="w-full h-full" strokeWidth={1.85} /> },
    { title: "My Borrows", href: "/borrow", icon: <ShoppingCart className="w-full h-full" strokeWidth={1.85} /> },
    { title: "Inventory", href: "/inventory", icon: <Package className="w-full h-full" strokeWidth={1.85} /> },
  ];

  if (user?.role === "admin") {
    dockItems.push(
      {
        title: "Product Listing",
        href: "/admin/products",
        icon: <ClipboardList className="w-full h-full" strokeWidth={1.85} />,
      },
      {
        title: "Borrow Approvals",
        href: "/borrow-approval",
        icon: <CheckCheck className="w-full h-full" strokeWidth={1.85} />,
      }
    );
  }

  return (
    <ReactLenis root options={LENIS_OPTIONS} ref={lenisRef}>
      <ScrollTriggerBridge />
      <div className="min-h-screen bg-white text-slate-900 dark:bg-[#05070c] dark:text-slate-100 transition-colors duration-300 flex flex-col relative z-0">
        <ScrollToTop />
        <ShapeGrid
          speed={0.5}
          squareSize={40}
          direction="diagonal"
          hoverTrailAmount={0}
          shape="square"
          hoverFillColor="rgba(163, 230, 53, 0.14)"
        />
        {!hideChrome && <Header user={user} />}

        <main className={`flex-1 ${hideChrome ? "pt-2 sm:pt-10 pb-6" : "pt-16 pb-8"}`}>
          <Suspense fallback={<RouteFallback />}>
            <RouteTransition routeKey={location.pathname}>
              <Routes location={location}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<CompleteProfile />} />
                <Route path="/teams" element={<Teams />} />
                <Route path="/profile/:rollNumber" element={<MemberProfile />} />
                <Route path="/admin/requests" element={<AdminRequestPage />} />
                <Route path="/admin/products" element={<AdminProductPage />} />
                <Route path="/borrow" element={<BorrowList />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/borrow-approval" element={<AdminBorrowApproval />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route
                  path="/email-verified/:verificationToken"
                  element={<EmailVerified />}
                />
              </Routes>
            </RouteTransition>
          </Suspense>
        </main>

        {!hideChrome && <FloatingDock items={dockItems} />}
        {!hideChrome && <Footer />}
        <Toaster position="top-right" richColors />
      </div>
    </ReactLenis>
  );
}

function App() {
  const [user, setUser] = useState(getCachedUser);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  return (
    <ThemeProvider>
      <AppShell user={user} />
    </ThemeProvider>
  );
}

export default App;
