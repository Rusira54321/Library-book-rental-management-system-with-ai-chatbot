// Maps cart, checkout, and rental-order endpoints to their controllers.
const router = require("express").Router();
const { optionalAuthMiddleware, authMiddlewareForOnlyCustomerRoutes } = require("../middleware/authMiddleware");
const { getCart, addCartItem, updateCartItem, removeCartItem, mergeGuestCart, checkout, getMyOrders } = require("../controllers/cartController");

router.get("/", optionalAuthMiddleware, getCart);

router.post("/items", optionalAuthMiddleware, addCartItem);

router.patch("/items/:itemId", optionalAuthMiddleware, updateCartItem);

router.delete("/items/:itemId", optionalAuthMiddleware, removeCartItem);

router.post("/merge", authMiddlewareForOnlyCustomerRoutes, mergeGuestCart);

router.post("/checkout", authMiddlewareForOnlyCustomerRoutes, checkout);

router.get("/orders", authMiddlewareForOnlyCustomerRoutes, getMyOrders);

module.exports = router;
