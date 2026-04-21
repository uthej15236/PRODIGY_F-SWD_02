const express = require("express");
const { body, param, query } = require("express-validator");
const { run, get, all } = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const validStatuses = ["Active", "Inactive", "On Leave"];

const employeeValidation = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required.")
    .isLength({ max: 50 })
    .withMessage("First name can be at most 50 characters."),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required.")
    .isLength({ max: 50 })
    .withMessage("Last name can be at most 50 characters."),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .matches(/^[0-9+\-\s]{7,15}$/)
    .withMessage("Phone number must be 7 to 15 characters and contain only digits or + - symbols."),
  body("department")
    .trim()
    .notEmpty()
    .withMessage("Department is required.")
    .isLength({ max: 80 })
    .withMessage("Department can be at most 80 characters."),
  body("role")
    .trim()
    .notEmpty()
    .withMessage("Role is required.")
    .isLength({ max: 80 })
    .withMessage("Role can be at most 80 characters."),
  body("salary")
    .notEmpty()
    .withMessage("Salary is required.")
    .isFloat({ min: 0 })
    .withMessage("Salary must be a positive number."),
  body("hireDate")
    .trim()
    .notEmpty()
    .withMessage("Hire date is required.")
    .isISO8601()
    .withMessage("Hire date must be in YYYY-MM-DD format."),
  body("status")
    .optional()
    .isIn(validStatuses)
    .withMessage(`Status must be one of: ${validStatuses.join(", ")}.`)
];

router.use(authMiddleware);

router.get(
  "/",
  [
    query("search")
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage("Search text is too long."),
    query("department")
      .optional()
      .trim()
      .isLength({ max: 80 })
      .withMessage("Department filter is too long."),
    query("status")
      .optional()
      .isIn(validStatuses)
      .withMessage("Invalid status filter.")
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { search = "", department = "", status = "" } = req.query;
      let sql = `
        SELECT
          id,
          first_name AS firstName,
          last_name AS lastName,
          email,
          phone,
          department,
          role,
          salary,
          hire_date AS hireDate,
          status,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM employees
      `;
      const conditions = [];
      const params = [];

      if (search) {
        const searchPattern = `%${search}%`;
        conditions.push(
          "(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR role LIKE ? OR department LIKE ?)"
        );
        params.push(
          searchPattern,
          searchPattern,
          searchPattern,
          searchPattern,
          searchPattern
        );
      }

      if (department) {
        conditions.push("department = ?");
        params.push(department);
      }

      if (status) {
        conditions.push("status = ?");
        params.push(status);
      }

      if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(" AND ")}`;
      }

      sql += " ORDER BY datetime(updated_at) DESC";

      const employees = await all(sql, params);
      res.json({ employees });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:id",
  [param("id").isInt({ min: 1 }).withMessage("Employee ID must be a positive number.")],
  validateRequest,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const employee = await get(
        `
          SELECT
            id,
            first_name AS firstName,
            last_name AS lastName,
            email,
            phone,
            department,
            role,
            salary,
            hire_date AS hireDate,
            status,
            created_at AS createdAt,
            updated_at AS updatedAt
          FROM employees
          WHERE id = ?
        `,
        [id]
      );

      if (!employee) {
        res.status(404).json({ message: "Employee not found." });
        return;
      }

      res.json({ employee });
    } catch (error) {
      next(error);
    }
  }
);

router.post("/", employeeValidation, validateRequest, async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      status: req.body.status || "Active"
    };

    const insertResult = await run(
      `
        INSERT INTO employees
          (first_name, last_name, email, phone, department, role, salary, hire_date, status)
        VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        payload.firstName,
        payload.lastName,
        payload.email,
        payload.phone,
        payload.department,
        payload.role,
        Number(payload.salary),
        payload.hireDate,
        payload.status
      ]
    );

    const createdEmployee = await get(
      `
        SELECT
          id,
          first_name AS firstName,
          last_name AS lastName,
          email,
          phone,
          department,
          role,
          salary,
          hire_date AS hireDate,
          status,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM employees
        WHERE id = ?
      `,
      [insertResult.lastID]
    );

    res.status(201).json({
      message: "Employee created successfully.",
      employee: createdEmployee
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT") {
      res.status(409).json({ message: "Employee email already exists." });
      return;
    }

    next(error);
  }
});

router.put(
  "/:id",
  [param("id").isInt({ min: 1 }).withMessage("Employee ID must be a positive number."), ...employeeValidation],
  validateRequest,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const existingEmployee = await get("SELECT id FROM employees WHERE id = ?", [id]);

      if (!existingEmployee) {
        res.status(404).json({ message: "Employee not found." });
        return;
      }

      const payload = {
        ...req.body,
        status: req.body.status || "Active"
      };

      await run(
        `
          UPDATE employees
          SET
            first_name = ?,
            last_name = ?,
            email = ?,
            phone = ?,
            department = ?,
            role = ?,
            salary = ?,
            hire_date = ?,
            status = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `,
        [
          payload.firstName,
          payload.lastName,
          payload.email,
          payload.phone,
          payload.department,
          payload.role,
          Number(payload.salary),
          payload.hireDate,
          payload.status,
          id
        ]
      );

      const updatedEmployee = await get(
        `
          SELECT
            id,
            first_name AS firstName,
            last_name AS lastName,
            email,
            phone,
            department,
            role,
            salary,
            hire_date AS hireDate,
            status,
            created_at AS createdAt,
            updated_at AS updatedAt
          FROM employees
          WHERE id = ?
        `,
        [id]
      );

      res.json({
        message: "Employee updated successfully.",
        employee: updatedEmployee
      });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT") {
        res.status(409).json({ message: "Employee email already exists." });
        return;
      }

      next(error);
    }
  }
);

router.delete(
  "/:id",
  [param("id").isInt({ min: 1 }).withMessage("Employee ID must be a positive number.")],
  validateRequest,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const deleteResult = await run("DELETE FROM employees WHERE id = ?", [id]);

      if (!deleteResult.changes) {
        res.status(404).json({ message: "Employee not found." });
        return;
      }

      res.json({ message: "Employee deleted successfully." });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
