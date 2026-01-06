const express = require("express");
const router = express.Router();
console.log('[authRoutes] created router type:', typeof router, 'keys:', Object.keys(router));

const { register, login } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

console.log('[authRoutes] exporting router type:', typeof router, 'keys:', Object.keys(router));
module.exports = router;