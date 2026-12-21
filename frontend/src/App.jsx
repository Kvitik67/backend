import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./auth";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Equipment from "./pages/Equipment";
import Locations from "./pages/Locations";
import Login from "./pages/Login";
import Movements from "./pages/Movements";
import Repairs from "./pages/Repairs";
import Reports from "./pages/Reports";
import Types from "./pages/Types";
import Users from "./pages/Users";
import WriteOffs from "./pages/WriteOffs";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="page-loader">
        <span className="spinner" /> Загрузка…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AdminOnly({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="equipment" element={<Equipment />} />
        <Route path="movements" element={<Movements />} />
        <Route path="repairs" element={<Repairs />} />
        <Route path="write-offs" element={<WriteOffs />} />
        <Route path="reports" element={<Reports />} />
        <Route path="types" element={<Types />} />
        <Route path="locations" element={<Locations />} />
        <Route path="employees" element={<Employees />} />
        <Route
          path="users"
          element={
            <AdminOnly>
              <Users />
            </AdminOnly>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
