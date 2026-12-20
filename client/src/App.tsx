import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";

import MainLayout from "./layouts/MainLayout";

// Lazy-loaded pages
const Home = lazy(() => import("./pages/Home"));
const Optimizer = lazy(() => import("./pages/Optimizer"));
const Results = lazy(() => import("./pages/Results"));
const Report = lazy(() => import("./pages/Report"));
const Methodology = lazy(() => import("./pages/Methodology"));
const Privacy = lazy(() => import("./pages/Privacy"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PricingUpdates = lazy(() => import("./pages/PricingUpdates"));

const PageLoader = () => (
  <div className="tw-loading" role="status" aria-label="Loading TokenWise">
    <div className="tw-scene" aria-hidden="true">
      <div className="tw-stack">
        <i></i><i></i><i></i>
      </div>
    </div>
    <img src={`${import.meta.env.BASE_URL}logo.png`} alt="TokenWise" width="216" height="72" />
    <span>Loading</span>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Token links are isolated from the global layout and chatbot. */}
          <Route path="pricing-updates" element={<PricingUpdates key="subscribe" action="subscribe" />} />
          <Route path="pricing-updates/confirm" element={<PricingUpdates key="confirm" action="confirm" />} />
          <Route path="pricing-updates/unsubscribe" element={<PricingUpdates key="unsubscribe" action="unsubscribe" />} />
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />

            <Route path="optimizer" element={<Optimizer />} />

            <Route path="results/:id" element={<Results />} />

            <Route path="report/:id" element={<Report />} />

            <Route path="methodology" element={<Methodology />} />

            <Route path="privacy" element={<Privacy />} />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#141417",
            color: "#FAFAFA",
            border: "1px solid #27272A",
            borderRadius: "12px",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#C2F527",
              secondary: "#09090B",
            },
          },
          error: {
            iconTheme: {
              primary: "#EF4444",
              secondary: "#FAFAFA",
            },
          },
        }}
      />
    </BrowserRouter>
  );
};

export default App;
