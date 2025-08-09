const express = require("express");
const router = express.Router();
const {
  initiatePaytm,
  paytmCallback,
  handleCOD,
} = require("../controllers/paymentController");

router.post("/paytm", initiatePaytm);
router.post("/callback", paytmCallback);
router.post("/cod", handleCOD);

module.exports = router;
