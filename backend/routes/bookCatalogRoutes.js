// Maps book catalog endpoints to their controller functions.
const router = require("express").Router();
const {authMiddlewareForOnlyAdminRoutes} = require("../middleware/authMiddleware")
const upload = require("../config/multer")
const {createBooks,IncreaseAvailableBookcount,deleteBooks,getBookImage} = require("../controllers/bookCatalogController")

router.get("/image/:imageId", getBookImage)

//new book adding route
router.post("/create",authMiddlewareForOnlyAdminRoutes,upload.single("image"),createBooks)
//Increase available stocks route
router.patch("/increaseStocks/:bookId",authMiddlewareForOnlyAdminRoutes,IncreaseAvailableBookcount)
//delete book route
router.delete("/deleteBook/:bookId",authMiddlewareForOnlyAdminRoutes,deleteBooks)


module.exports = router