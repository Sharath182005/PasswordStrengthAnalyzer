const crypto = require("crypto");
const bcrypt = require("bcrypt");
const db = require("../config/database");

const checkPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    // Create SHA-256 fingerprint
    const fingerprint = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");

    // Check if password already exists
    db.get(
      "SELECT * FROM passwords WHERE fingerprint = ?",
      [fingerprint],
      async (err, row) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: err.message,
          });
        }

        if (row) {
          return res.status(400).json({
            success: false,
            message: "❌ Password already used!",
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save password
        db.run(
  "INSERT INTO passwords (plain_password, fingerprint, password_hash) VALUES (?, ?, ?)",
  [password, fingerprint, hashedPassword],
          function (err) {
            if (err) {
              return res.status(500).json({
                success: false,
                message: err.message,
              });
            }

            return res.json({
              success: true,
              message: "✅ Password stored successfully!",
            });
          }
        );
      }
    );
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = { checkPassword };