const express = require("express");
const router = express.Router();

const { checkPassword } = require("../controllers/passwordController");

router.post("/check", checkPassword);

module.exports = router;