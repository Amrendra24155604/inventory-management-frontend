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
import { BackendStatusBanner } from "./components/ui/backend-status-banner.jsx";
import AiWorkflowIllustration from "./components/AiWorkflowTest/AiWorkflowIllustration.jsx";
import {
  Users,
  Package,
  ShoppingCart,
  ClipboardList,
  CheckCheck,
} from "lucide-react";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { getCachedUser, fetchCurrentUser, wakeBackend } from "./utils/auth.js";
import {
  initBackendLifecycle,
  subscribeBackendReconnect,
} from "./utils/backendLifecycle.js";

import Teams from "./components/Teams/Teams.jsx";
import AdminProductPage from "./components/AdminProductList/AdminProductPage.jsx";
import AdminBorrowApproval from "./components/BorrowApproval/BorrowApprovalPage.jsx";
import BorrowList from "./components/UserBorrowList/UserBorrowList.jsx";
import Inventory from "./components/Inventory/Inventory.jsx";

const loadLandingPage = () => import("./components/LandingPage/LandingPage.jsx");
const loadLogin = () => import("./components/Login/Login.jsx");
const loadRegister = () => import("./components/Register/Register.jsx");
const loadProfile = () => import("./components/Profile/Profile.jsx");
const loadMemberProfile = () => import("./components/MemberProfile/MemberProfile.jsx");
const loadAdminRequestPage = () => import("./components/AdminRequestPage/AdminRequestPage.jsx");
const loadVerifyEmail = () => import("./components/verifyemail/VerifyEmail.jsx");
const loadEmailVerified = () => import("./components/EmailVerified/EmailVerified.jsx");

const LandingPage = lazy(loadLandingPage);
const Login = lazy(loadLogin);
const Register = lazy(loadRegister);
const CompleteProfile = lazy(loadProfile);
const MemberProfile = lazy(loadMemberProfile);
const AdminRequestPage = lazy(loadAdminRequestPage);
const VerifyEmail = lazy(loadVerifyEmail);
const EmailVerified = lazy(loadEmailVerified);

const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.14,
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

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

const isPageReload =
  typeof performance !== "undefined" &&
  performance.getEntriesByType?.("navigation")?.[0]?.type === "reload";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();
  const handledReloadRef = useRef(false);

  useEffect(() => {
    if (!handledReloadRef.current && isPageReload) {
      handledReloadRef.current = true;
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      lenis?.scrollTo(0, { immediate: true, force: true });
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        lenis?.scrollTo(0, { immediate: true, force: true });
      });
      return;
    }

    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, hash, lenis]);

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
  const [enableLenis] = useState(() => {
    if (typeof window === "undefined") return false;
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
    return !isTouch && window.innerWidth >= 768;
  });

  useEffect(() => {
    if (!enableLenis) return;
    const tick = (time) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(500, 33);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [enableLenis]);

  const excludedPaths = ["/login", "/register"];
  const hideChrome = excludedPaths.includes(location.pathname);

  const dockItems = [
    {
      title: "Teams",
      href: "/teams",
      icon: <Users className="w-full h-full" strokeWidth={1.85} />,
    },
    {
      title: "My Borrows",
      href: "/borrow",
      icon: <ShoppingCart className="w-full h-full" strokeWidth={1.85} />,
    },
    {
      title: "Inventory",
      href: "/inventory",
      icon: <Package className="w-full h-full" strokeWidth={1.85} />,
    },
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

  const shellContent = (
    <div
      className={`${
        hideChrome ? "min-h-dvh lg:h-dvh lg:overflow-hidden" : "min-h-screen overflow-x-clip"
      } bg-white text-slate-900 dark:bg-[#05070c] dark:text-slate-100 transition-colors duration-300 flex flex-col relative z-0`}
    >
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
      <BackendStatusBanner />

      <main
        className={`flex-1 ${
          hideChrome ? "min-h-0 flex items-center justify-center px-4 py-3" : "pt-16 pb-8"
        }`}
      >
        <Suspense fallback={<RouteFallback />}>
          <RouteTransition routeKey={location.pathname}>
            <Routes location={location}>
              <Route
                path="/ai-test"
                element={
                  <div className="min-h-screen flex items-center justify-center p-6">
                    <AiWorkflowIllustration />
                  </div>
                }
              />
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
  );

  if (!enableLenis) {
    return shellContent;
  }

  return (
    <ReactLenis root options={LENIS_OPTIONS} ref={lenisRef}>
      <ScrollTriggerBridge />
      {shellContent}
    </ReactLenis>
  );
}

function App() {
  const [user, setUser] = useState(getCachedUser);

  useEffect(() => {
    const t0 = performance.now();
    const cleanupLifecycle = initBackendLifecycle();

    const loadUser = async () => {
      const ready = await wakeBackend();
      if (!ready) {
        return;
      }
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      console.info(
        `[perf] App profile restoration completed in ${(performance.now() - t0).toFixed(1)}ms`
      );
    };
    loadUser();

    const unsubReconnect = subscribeBackendReconnect(() => {
      fetchCurrentUser().then((currentUser) => {
        setUser(currentUser);
      });
    });

    return () => {
      cleanupLifecycle();
      unsubReconnect();
    };
  }, []);

  return (
    <ThemeProvider>
      <AppShell user={user} />
    </ThemeProvider>
  );
}

export default App;
