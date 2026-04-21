const { validationResult } = require("express-validator");

function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    next();
    return;
  }

  res.status(400).json({
    message: "Validation failed.",
    errors: errors.array().map(({ path, msg }) => ({
      field: path,
      message: msg
    }))
  });
}

module.exports = validateRequest;
