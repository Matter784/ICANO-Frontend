import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import BatchResults from "./pages/BatchResults";
import Batches from "./pages/Batches";
import Profile from "./pages/Profile";
import Pricing from "./pages/Pricing";
import BillingHistory from "./pages/BillingHistory";
import NotFound from "./pages/NotFound";
import { AIPage } from "./pages/AIPage";
import TokenTransactions from "./pages/TokenTransactions";
import AiHistory from "./pages/AiHistory";
import AiResults from "./pages/AiResults";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/pricing" element={<Pricing />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/batches" element={<Batches />} />
          <Route path="/batches/:batchId" element={<BatchResults />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/billing" element={<BillingHistory />} />
          <Route path="/ai" element={<AIPage />} />
          <Route path="/tokens" element={<TokenTransactions />} />
          <Route path="/ai-history" element={<AiHistory />} />
          <Route path="/ai-history/:searchId" element={<AiResults />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
