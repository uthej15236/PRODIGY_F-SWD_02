import { useCallback, useEffect, useState } from "react";
import api, { setAuthToken } from "./api/client";
import LoginView from "./components/LoginView";
import DashboardView from "./components/DashboardView";
import EmployeeForm from "./components/EmployeeForm";
import "./styles.css";

function readStoredAdmin() {
  try {
    return JSON.parse(localStorage.getItem("ems_admin") || "null");
  } catch (error) {
    return null;
  }
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("ems_token") || "");
  const [admin, setAdmin] = useState(() => readStoredAdmin());

  const [employees, setEmployees] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loginLoading, setLoginLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [authError, setAuthError] = useState("");
  const [dashboardError, setDashboardError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("ems_token");
    localStorage.removeItem("ems_admin");
    setAuthToken("");
    setToken("");
    setAdmin(null);
    setEmployees([]);
    setDashboardError("");
  }, []);

  const fetchEmployees = useCallback(async () => {
    if (!token) {
      return;
    }

    setTableLoading(true);
    setDashboardError("");

    try {
      const params = {};

      if (searchText.trim()) {
        params.search = searchText.trim();
      }

      if (departmentFilter !== "All") {
        params.department = departmentFilter;
      }

      if (statusFilter !== "All") {
        params.status = statusFilter;
      }

      const response = await api.get("/employees", { params });
      setEmployees(response.data.employees || []);
    } catch (error) {
      if (error?.response?.status === 401) {
        logout();
        setAuthError("Session expired. Please sign in again.");
        return;
      }

      const message =
        error?.response?.data?.message ||
        "Could not fetch employees. Please check backend status.";
      setDashboardError(message);
    } finally {
      setTableLoading(false);
    }
  }, [token, searchText, departmentFilter, statusFilter, logout]);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const timerId = setTimeout(() => {
      fetchEmployees();
    }, 250);

    return () => clearTimeout(timerId);
  }, [token, fetchEmployees]);

  async function handleLogin(credentials) {
    setLoginLoading(true);
    setAuthError("");

    try {
      const response = await api.post("/auth/login", credentials);
      const authToken = response.data.token;
      const adminInfo = response.data.admin;

      localStorage.setItem("ems_token", authToken);
      localStorage.setItem("ems_admin", JSON.stringify(adminInfo));
      setToken(authToken);
      setAdmin(adminInfo);
      setAuthToken(authToken);
    } catch (error) {
      const message =
        error?.response?.data?.message || "Login failed. Please check your credentials.";
      setAuthError(message);
    } finally {
      setLoginLoading(false);
    }
  }

  function openCreateForm() {
    setEditingEmployee(null);
    setIsFormOpen(true);
  }

  function openEditForm(employee) {
    setEditingEmployee(employee);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingEmployee(null);
  }

  async function handleSaveEmployee(payload) {
    setIsSaving(true);

    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, payload);
      } else {
        await api.post("/employees", payload);
      }

      closeForm();
      await fetchEmployees();
    } catch (error) {
      throw error;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteEmployee(employee) {
    const confirmed = window.confirm(
      `Delete ${employee.firstName} ${employee.lastName}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/employees/${employee.id}`);
      await fetchEmployees();
    } catch (error) {
      const message =
        error?.response?.data?.message || "Unable to delete employee right now.";
      setDashboardError(message);
    }
  }

  if (!token) {
    return <LoginView onLogin={handleLogin} loading={loginLoading} errorMessage={authError} />;
  }

  return (
    <>
      <DashboardView
        admin={admin}
        employees={employees}
        loading={tableLoading}
        errorMessage={dashboardError}
        searchText={searchText}
        onSearchChange={setSearchText}
        departmentFilter={departmentFilter}
        onDepartmentChange={setDepartmentFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onAddEmployee={openCreateForm}
        onEditEmployee={openEditForm}
        onDeleteEmployee={handleDeleteEmployee}
        onRefresh={fetchEmployees}
        onLogout={logout}
      />

      <EmployeeForm
        isOpen={isFormOpen}
        initialData={editingEmployee}
        onSave={handleSaveEmployee}
        onClose={closeForm}
        isSaving={isSaving}
      />
    </>
  );
}

export default App;
