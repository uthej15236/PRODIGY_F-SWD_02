function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}-${month}-${year}`;
}

function DashboardView({
  admin,
  employees,
  loading,
  errorMessage,
  searchText,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  statusFilter,
  onStatusChange,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onRefresh,
  onLogout
}) {
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((item) => item.status === "Active").length;
  const onLeaveEmployees = employees.filter((item) => item.status === "On Leave").length;
  const totalPayroll = employees.reduce(
    (total, current) => total + Number(current.salary || 0),
    0
  );
  const departments = [...new Set(employees.map((item) => item.department))].sort();

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>{admin?.name || "Admin"} Dashboard</h1>
          <p className="subtitle">Manage employee records securely with full CRUD actions.</p>
        </div>
        <div className="topbar-actions">
          <button type="button" className="ghost-btn" onClick={onRefresh}>
            Refresh
          </button>
          <button type="button" className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="stat-grid">
        <article className="stat-card stagger-1">
          <p>Total Employees</p>
          <h2>{totalEmployees}</h2>
        </article>
        <article className="stat-card stagger-2">
          <p>Active Employees</p>
          <h2>{activeEmployees}</h2>
        </article>
        <article className="stat-card stagger-3">
          <p>On Leave</p>
          <h2>{onLeaveEmployees}</h2>
        </article>
        <article className="stat-card stagger-4">
          <p>Total Payroll</p>
          <h2>{formatCurrency(totalPayroll)}</h2>
        </article>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h3>Employees Directory</h3>
          <button type="button" onClick={onAddEmployee}>
            + Add Employee
          </button>
        </div>

        <div className="filters">
          <input
            type="text"
            placeholder="Search by name, email, role, department..."
            value={searchText}
            onChange={(event) => onSearchChange(event.target.value)}
          />

          <select
            value={departmentFilter}
            onChange={(event) => onDepartmentChange(event.target.value)}
          >
            <option value="All">All Departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>

        {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Salary</th>
                <th>Status</th>
                <th>Hire Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No employees found for current filter.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.firstName} {employee.lastName}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department}</td>
                    <td>{employee.role}</td>
                    <td>{formatCurrency(employee.salary)}</td>
                    <td>
                      <span className={`badge badge-${employee.status.replace(" ", "-").toLowerCase()}`}>
                        {employee.status}
                      </span>
                    </td>
                    <td>{formatDate(employee.hireDate)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="table-btn"
                          onClick={() => onEditEmployee(employee)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="table-btn danger"
                          onClick={() => onDeleteEmployee(employee)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default DashboardView;
