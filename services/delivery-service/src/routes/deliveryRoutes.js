
const express = require("express");
const router = express.Router();

const {
    assignDelivery,
    getAllDeliveries,
    getDeliveryByOrderId,
    updateDeliveryStatus
} = require("../controllers/deliveryController");

router.post("/:orderId/assign", assignDelivery);

router.get("/", getAllDeliveries);

router.get("/:orderId", getDeliveryByOrderId);

router.patch("/:orderId/status", updateDeliveryStatus);

module.exports = router;
