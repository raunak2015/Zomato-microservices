
const pool = require("../config/db");

const createDeliveryTable = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS deliveries (
            id SERIAL PRIMARY KEY,
            order_id INTEGER UNIQUE NOT NULL,
            restaurant_id VARCHAR(100) NOT NULL,
            delivery_partner VARCHAR(100),
            delivery_status VARCHAR(30) DEFAULT 'ASSIGNED',
            delivery_address TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    await pool.query(query);
    console.log("Delivery table ready");
};

module.exports = {
    createDeliveryTable
};
