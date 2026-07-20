const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/auth");

router.use(authMiddleware);

router.get("/dashboard", userController.dashboard);
router.post("/generate-emails", userController.generateEmails);
router.get("/generated-emails", userController.generatedEmails);
router.get("/rooms", userController.rooms);
router.post("/deposit", userController.deposit);
router.get("/deposit-job/:jobId", userController.depositJob);
router.get("/balance", userController.balance);
router.get("/deposits", userController.deposits);
router.get("/payment-reports", userController.paymentReports);
router.post("/withdraw", userController.withdraw);
router.get("/snapshot", userController.snapshot);
router.put("/profile", userController.updateProfile);

module.exports = router;
