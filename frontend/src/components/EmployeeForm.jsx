import { useEffect, useState } from "react";

const initialFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  role: "",
  salary: "",
  hireDate: "",
  status: "Active"
};

function EmployeeForm({ isOpen, initialData, onSave, onClose, isSaving }) {
  const [formData, setFormData] = useState(initialFormState);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!initialData) {
      setFormData(initialFormState);
      setErrorMessage("");
      return;
    }

    setFormData({
      firstName: initialData.firstName || "",
      lastName: initialData.lastName || "",
      email: initialData.email || "",
      phone: initialData.phone || "",
      department: initialData.department || "",
      role: initialData.role || "",
      salary: initialData.salary || "",
      hireDate: (initialData.hireDate || "").slice(0, 10),
      status: initialData.status || "Active"
    });
    setErrorMessage("");
  }, [initialData]);

  if (!isOpen) {
    return null;
  }

  function updateField(field, value) {
    setFormData((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (Number(formData.salary) < 0) {
      setErrorMessage("Salary must be zero or more.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(formData.phone)) {
      setErrorMessage("Phone number must be 7-15 characters (digits, +, -, space).");
      return;
    }

    try {
      await onSave({
        ...formData,
        salary: Number(formData.salary)
      });
    } catch (error) {
      const apiError =
        error?.response?.data?.message || "Unable to save employee. Please try again.";
      setErrorMessage(apiError);
    }
  }

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true">
      <section className="employee-drawer slide-in-right">
        <header className="drawer-header">
          <h2>{initialData ? "Edit Employee" : "Add New Employee"}</h2>
          <button type="button" className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </header>

        <form className="employee-form-grid" onSubmit={handleSubmit}>
          <label>
            First Name
            <input
              type="text"
              value={formData.firstName}
              onChange={(event) => updateField("firstName", event.target.value)}
              maxLength={50}
              required
            />
          </label>

          <label>
            Last Name
            <input
              type="text"
              value={formData.lastName}
              onChange={(event) => updateField("lastName", event.target.value)}
              maxLength={50}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={formData.email}
              onChange={(event) => updateField("email", event.target.value)}
              required
            />
          </label>

          <label>
            Phone
            <input
              type="text"
              value={formData.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              required
            />
          </label>

          <label>
            Department
            <input
              type="text"
              value={formData.department}
              onChange={(event) => updateField("department", event.target.value)}
              maxLength={80}
              required
            />
          </label>

          <label>
            Role
            <input
              type="text"
              value={formData.role}
              onChange={(event) => updateField("role", event.target.value)}
              maxLength={80}
              required
            />
          </label>

          <label>
            Salary
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.salary}
              onChange={(event) => updateField("salary", event.target.value)}
              required
            />
          </label>

          <label>
            Hire Date
            <input
              type="date"
              value={formData.hireDate}
              onChange={(event) => updateField("hireDate", event.target.value)}
              required
            />
          </label>

          <label>
            Status
            <select
              value={formData.status}
              onChange={(event) => updateField("status", event.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>
            </select>
          </label>

          {errorMessage ? <p className="error-text full-width">{errorMessage}</p> : null}

          <div className="form-actions full-width">
            <button type="button" className="ghost-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : initialData ? "Update Employee" : "Create Employee"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EmployeeForm;
