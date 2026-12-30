// Maps book search endpoints to their controller functions.
const router = require("express").Router();
const {bookSearch} = require("../controllers/bookSearchController")
router.get("/", bookSearch);

module.exports = router;