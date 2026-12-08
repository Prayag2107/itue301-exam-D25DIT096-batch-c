import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import BookParcelPage from "./pages/BookParcelPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyParcelsPage from "./pages/MyParcelsPage.jsx";

const AgentPanel = lazy(() => import("./pages/AgentPanel.jsx"));

function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="page-wrap">
        <Suspense fallback={<div className="loading-card">Loading agent tools...</div>}>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute requiredRole="agent">
                  <AgentPanel />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="site-footer">SwiftParcel · Delivering with care</footer>
    </div>
  );
}

export default App;
