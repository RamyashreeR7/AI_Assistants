
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const SignUp = lazy(() => import("./pages/SignUp"));
const SignIn = lazy(() => import("./pages/SignIn"));
const About = lazy(() => import("./pages/About"));
const MyModels = lazy(() => import("./pages/MyModels"));
const CreateModel = lazy(() => import("./pages/CreateModel"));
const ModelDetail = lazy(() => import("./pages/ModelDetail"));
const SupabaseTestPage = lazy(() => import("./pages/SupabaseTestPage"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/about" element={<About />} />
              
              {/* Protected Routes */}
              <Route path="/my-models" element={
                <ProtectedRoute>
                  <MyModels />
                </ProtectedRoute>
              } />
              <Route path="/create-model" element={
                <ProtectedRoute>
                  <CreateModel />
                </ProtectedRoute>
              } />
              <Route path="/model/:id" element={
                <ProtectedRoute>
                  <ModelDetail />
                </ProtectedRoute>
              } />
              <Route path="/supabase-test" element={
                <ProtectedRoute>
                  <SupabaseTestPage />
                </ProtectedRoute>
              } />
              
              {/* Fallback Routes */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
