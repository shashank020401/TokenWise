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

const PageLoader = () => {
  return (
    <div
      role="status"
      className="flex min-h-[70vh] flex-col items-center justify-center gap-5"
    >
      <div className="relative flex size-14 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-primary/10" />

        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary motion-reduce:animate-none" />

        <div className="size-3 rounded-full bg-primary shadow-[0_0_20px_#C2F527]" />
      </div>

      <span className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
        Loading TokenWise
      </span>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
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
