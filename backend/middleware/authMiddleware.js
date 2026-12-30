// Reads and verifies authentication tokens before allowing protected requests.
const { verifyToken } = require("../config/jwtConfig")

const getTokenPayload = (req) => {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.startsWith("Bearer ") ? req.headers.authorization.split(" ")[1] : null);
    if (!token) return null;
    return verifyToken(token);
};

const authMiddlewareForOnlyCustomerRoutes = (req, res, next) => {
    try {
        const payload = getTokenPayload(req);
        if (!payload) return res.status(401).json({ message: "Token is missing" });
        if (payload.role !== "customer") return res.status(403).json({ message: "Unauthorized request" });
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token is invalid" });
    }
};

const authMiddlewareForOnlyAdminRoutes = (req, res, next) => {
    try {
        const payload = getTokenPayload(req);
        if (!payload) return res.status(401).json({ message: "Token is missing" });
        if (payload.role !== "admin") return res.status(403).json({ message: "Unauthorized request" });
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token is invalid" });
    }
};

const authMiddlewareForpublicRoutes = (req, res, next) => {
    try {
        const payload = getTokenPayload(req);
        if (!payload) return res.status(401).json({ message: "Token is missing" });
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token is invalid" });
    }
};

const optionalAuthMiddleware = (req, res, next) => {
    try {
        req.user = getTokenPayload(req);
    } catch (error) {
        req.user = null;
    }
    next();
};

module.exports = { authMiddlewareForOnlyCustomerRoutes, authMiddlewareForOnlyAdminRoutes, authMiddlewareForpublicRoutes, optionalAuthMiddleware };
