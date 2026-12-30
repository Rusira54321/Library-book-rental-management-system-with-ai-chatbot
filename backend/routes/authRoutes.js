// Maps authentication endpoints to their controller functions.
const router = require("express").Router();
const {registerUser,loginUser,logoutUser} = require('../controllers/authController')
//register route
router.post("/register", registerUser);
//login route
router.post('/login',loginUser)
//logout route
router.post("/logout", logoutUser);
module.exports = router;