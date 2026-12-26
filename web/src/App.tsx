import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth, type UserRole } from "@/context/AuthContext";
import { LoginPage, roleHomeRoute } from "@/components/LoginPage";
import { BanquilloPlaceholder } from "@/modules/banquillo/BanquilloPlaceholder";
import { DespachoPlaceholder } from "@/modules/despacho/DespachoPlaceholder";

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
        Cargando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHomeRoute(user.role)} replace />;
  }

  return <>{children}</>;
}

function PublicOnlyLogin() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
        Cargando sesión...
      </div>
    );
  }

  if (user && (user.role === "DIRECTIVA" || user.role === "ENTRENADOR")) {
    return <Navigate to={roleHomeRoute(user.role)} replace />;
  }

  return <LoginPage />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyLogin />} />
      <Route
        path="/banquillo/*"
        element={
          <ProtectedRoute allowedRoles={["ENTRENADOR"]}>
            <BanquilloPlaceholder />
          </ProtectedRoute>
        }
      />
      <Route
        path="/despacho/*"
        element={
          <ProtectedRoute allowedRoles={["DIRECTIVA"]}>
            <DespachoPlaceholder />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
