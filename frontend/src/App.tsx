import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppShell } from "./components/AppShell";

import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AssetsListPage } from "./pages/AssetsListPage";
import { AssetFormPage } from "./pages/AssetFormPage";
import { AssetDetailPage } from "./pages/AssetDetailPage";
import { AssignmentsListPage } from "./pages/AssignmentsListPage";
import { TransfersListPage } from "./pages/TransfersListPage";
import { MaintenanceListPage } from "./pages/MaintenanceListPage";
import { AuditsListPage } from "./pages/AuditsListPage";
import { DisposalsListPage } from "./pages/DisposalsListPage";
import { ReportsPage } from "./pages/ReportsPage";
import { DepartmentsPage } from "./pages/settings/DepartmentsPage";
import { LocationsPage } from "./pages/settings/LocationsPage";
import { CategoriesPage } from "./pages/settings/CategoriesPage";
import { SuppliersPage } from "./pages/settings/SuppliersPage";
import { UsersPage } from "./pages/settings/UsersPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<DashboardPage />} />

                <Route path="/assets" element={<AssetsListPage />} />
                <Route path="/assets/new" element={<AssetFormPage />} />
                <Route path="/assets/:id" element={<AssetDetailPage />} />
                <Route path="/assets/:id/edit" element={<AssetFormPage />} />

                <Route path="/assignments" element={<AssignmentsListPage />} />
                <Route path="/transfers" element={<TransfersListPage />} />
                <Route path="/maintenance" element={<MaintenanceListPage />} />
                <Route path="/audits" element={<AuditsListPage />} />
                <Route path="/disposals" element={<DisposalsListPage />} />
                <Route path="/reports" element={<ReportsPage />} />

                <Route path="/settings/departments" element={<DepartmentsPage />} />
                <Route path="/settings/locations" element={<LocationsPage />} />
                <Route path="/settings/categories" element={<CategoriesPage />} />
                <Route path="/settings/suppliers" element={<SuppliersPage />} />
                <Route path="/settings/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
