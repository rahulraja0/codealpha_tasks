const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const  getDashboardStats  = require("../controllers/dashboard.controller");
const routes = express.Router();

routes.get("/stats", authMiddleware, getDashboardStats);

module.exports = routes;