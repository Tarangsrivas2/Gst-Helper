import { useState } from "react";
import { Layout } from "./components/Layout";
import { Tour, tourSeen } from "./components/Tour";
import { usePage } from "./router";
import { AuthProvider } from "./auth";

// Public Marketing Site Components
import { PublicNavbar } from "./components/PublicNavbar";
import { PublicFooter } from "./components/PublicFooter";
import { HomePage } from "./pages/public/HomePage";
import { FeaturesPage } from "./pages/public/FeaturesPage";
import { SolutionsPage } from "./pages/public/SolutionsPage";
import { PricingPage } from "./pages/public/PricingPage";
import { AboutPage } from "./pages/public/AboutPage";
import { ContactPage } from "./pages/public/ContactPage";
import { LoginPage } from "./pages/public/LoginPage";
import { RegisterPage } from "./pages/public/RegisterPage";

// Role-based Dashboard Views
import { AccountantDashboard } from "./pages/AccountantDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";

// Core App Pages (Existing Dashboard & Return Flow - Fully Preserved)
import { Dashboard } from "./pages/Dashboard";
import { NewFiling } from "./pages/NewFiling";
import { Upload } from "./pages/Upload";
import { Processing } from "./pages/Processing";
import { Results } from "./pages/Results";
import { Errors } from "./pages/Errors";
import { Downloads } from "./pages/Downloads";
import { Help } from "./pages/Help";

const PUBLIC_PAGES = new Set([
  "home",
  "features",
  "solutions",
  "pricing",
  "about",
  "contact",
  "login",
  "register",
]);

export function App() {
  const page = usePage();
  const [tour, setTour] = useState(() => !tourSeen());
  const open = (): void => setTour(true);

  const isPublic = PUBLIC_PAGES.has(page);

  return (
    <AuthProvider>
      {isPublic ? (
        <div className="min-h-screen flex flex-col justify-between">
          <PublicNavbar />
          <main className="flex-1">
            {page === "home" && <HomePage />}
            {page === "features" && <FeaturesPage />}
            {page === "solutions" && <SolutionsPage />}
            {page === "pricing" && <PricingPage />}
            {page === "about" && <AboutPage />}
            {page === "contact" && <ContactPage />}
            {page === "login" && <LoginPage />}
            {page === "register" && <RegisterPage />}
          </main>
          <PublicFooter />
        </div>
      ) : (
        <Layout page={page}>
          {page === "dashboard" && <Dashboard onTour={open} />}
          {page === "accountant-dashboard" && <AccountantDashboard />}
          {page === "admin-dashboard" && <AdminDashboard />}
          {page === "new" && <NewFiling />}
          {page === "upload" && <Upload />}
          {page === "processing" && <Processing />}
          {page === "results" && <Results />}
          {page === "errors" && <Errors />}
          {page === "downloads" && <Downloads />}
          {page === "help" && <Help onTour={open} />}
          <Tour open={tour} onClose={() => setTour(false)} />
        </Layout>
      )}
    </AuthProvider>
  );
}

