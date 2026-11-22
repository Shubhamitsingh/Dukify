import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { PublicSupportPage } from "./demoRequests";
import { ApplyPage } from "./onboarding/ApplyPage";
import { Login } from "./login";
import { BrandApp, BrandStoreProvider } from "./brand";
import { SuperAdminApp } from "./SuperAdminApp";
import { AccessProvider } from "./access";
import { homeForRole, isBrandRole, isBrandWorkspacePath, isPlatformRole } from "./auth";

export default function App({ session, dark, onLogin, onLogout, onToggleDark }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogin = (next) => {
    onLogin(next);
    navigate(homeForRole(next.role), { replace: true });
  };

  if (location.pathname === "/brand/apply") {
    return <ApplyPage />;
  }

  // Platform app only — marketing landing lives in a separate site
  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/support" element={<PublicSupportPage />} />
        <Route path="/login" element={<Login onSuccess={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (location.pathname === "/" || location.pathname === "" || location.pathname === "/login") {
    return <Navigate to={homeForRole(session.role)} replace />;
  }

  const handleLogout = () => {
    onLogout();
    navigate("/login", { replace: true });
  };

  return (
    <AccessProvider principal={session}>
      {isBrandRole(session.role) ? (
        !isBrandWorkspacePath(location.pathname) ? (
          <Navigate to={homeForRole(session.role)} replace />
        ) : (
          <BrandStoreProvider>
            <BrandApp session={session} onLogout={handleLogout} dark={dark} onToggleDark={onToggleDark} />
          </BrandStoreProvider>
        )
      ) : isPlatformRole(session.role) ? (
        isBrandWorkspacePath(location.pathname) ? (
          <Navigate to={homeForRole(session.role)} replace />
        ) : (
          <SuperAdminApp onLogout={handleLogout} dark={dark} onToggleDark={onToggleDark} />
        )
      ) : (
        <Navigate to="/login" replace />
      )}
    </AccessProvider>
  );
}
