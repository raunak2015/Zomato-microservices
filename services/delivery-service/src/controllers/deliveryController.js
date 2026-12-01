const pool = require("../config/db");

// 1. Assign delivery to an order

const assignDelivery = async (req, res) => {
    try {
        const { orderId } = req.params;

        const {
            restaurantId,
            deliveryPartner,
            deliveryAddress
        } = req.body;

        if (!deliveryPartner) {
            return res.status(400).json({
                success: false,
                message: "Delivery partner is required"
            });
        }

        const result = await pool.query(
            `UPDATE deliveries
             SET delivery_partner = $1,
                 delivery_status = 'ASSIGNED',
                 updated_at = CURRENT_TIMESTAMP
             WHERE order_id = $2
             AND delivery_status = 'PENDING'
             RETURNING *`,
            [deliveryPartner, orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Pending delivery not found or already assigned"
            });
        }

        res.status(200).json({
            success: true,
            message: "Delivery partner assigned successfully",
            delivery: result.rows[0]
        });

    } catch (error) {
        console.error("Assign delivery error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to assign delivery"
        });
    }
};



// 2. Get all deliveries
const getAllDeliveries = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM deliveries ORDER BY created_at DESC"
        );

        res.status(200).json({
            success: true,
            count: result.rows.length,
            deliveries: result.rows
        });

    } catch (error) {
        console.error("Get deliveries error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch deliveries"
        });
    }
};


// 3. Get delivery by order ID
const getDeliveryByOrderId = async (req, res) => {
    try {
        const { orderId } = req.params;

        const result = await pool.query(
            "SELECT * FROM deliveries WHERE order_id = $1",
            [orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found"
            });
        }

        res.status(200).json({
            success: true,
            delivery: result.rows[0]
        });

    } catch (error) {
        console.error("Get delivery error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch delivery"
        });
    }
};


// 4. Update delivery status
const updateDeliveryStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { deliveryStatus } = req.body;

        const allowedStatuses = [
            "PENDING",
            "ASSIGNED",
            "PICKED_UP",
            "IN_TRANSIT",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(deliveryStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery status",
                allowedStatuses
            });
        }

        const result = await pool.query(
            `UPDATE deliveries
             SET delivery_status = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE order_id = $2
             RETURNING *`,
            [deliveryStatus, orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Delivery not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Delivery status updated successfully",
            delivery: result.rows[0]
        });

    } catch (error) {
        console.error("Update delivery error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update delivery status"
        });
    }
};


module.exports = {
    assignDelivery,
    getAllDeliveries,
    getDeliveryByOrderId,
    updateDeliveryStatus
};
