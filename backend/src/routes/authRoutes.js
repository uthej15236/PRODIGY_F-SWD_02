const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body } = require("express-validator");
const { get } = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/login",
  [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required.")
      .isEmail()
      .withMessage("Enter a valid email address.")
      .normalizeEmail(),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required.")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long.")
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const admin = await get(
        "SELECT id, name, email, password_hash FROM admins WHERE email = ?",
        [email]
      );

      if (!admin) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      const passwordMatches = await bcrypt.compare(password, admin.password_hash);

      if (!passwordMatches) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      const token = jwt.sign(
        {
          adminId: admin.id,
          email: admin.email,
          name: admin.name
        },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.json({
        message: "Login successful.",
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/me", authMiddleware, async (req, res, next) => {
  try {
    const admin = await get("SELECT id, name, email FROM admins WHERE id = ?", [
      req.user.adminId
    ]);

    if (!admin) {
      res.status(404).json({ message: "Admin account not found." });
      return;
    }

    res.json({ admin });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
