
const {
    getChannel,
    QUEUE
} = require("../config/rabbitmq");

const pool = require("../config/db");

const startConsumer = async () => {
    const channel = getChannel();

    if (!channel) {
        throw new Error(
            "RabbitMQ channel is not ready"
        );
    }

    await channel.prefetch(1);

    channel.consume(QUEUE, async (message) => {
        if (!message) return;

        try {
            const event = JSON.parse(
                message.content.toString()
            );

            console.log(
                "Delivery Service received:",
                event.type
            );

            if (event.type === "order.created") {
                if (
                    !event.orderId ||
                    !event.restaurantId ||
                    !event.deliveryAddress
                ) {
                    throw new Error(
                        "Required order details are missing"
                    );
                }

                const query = `
                    INSERT INTO deliveries
                    (
                        order_id,
                        restaurant_id,
                        delivery_status,
                        delivery_address
                    )
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (order_id) DO NOTHING
                    RETURNING *
                `;

                const result = await pool.query(query, [
                    event.orderId,
                    event.restaurantId,
                    "PENDING",
                    event.deliveryAddress
                ]);

                if (result.rows.length > 0) {
                    console.log(
                        "Delivery record created for order:",
                        event.orderId
                    );
                } else {
                    console.log(
                        "Delivery already exists for order:",
                        event.orderId
                    );
                }
            }

            else if (event.type === "order.cancelled") {
                await pool.query(
                    `UPDATE deliveries
                     SET delivery_status = 'CANCELLED',
                         updated_at = CURRENT_TIMESTAMP
                     WHERE order_id = $1
                     AND delivery_status <> 'DELIVERED'`,
                    [event.orderId]
                );

                console.log(
                    "Delivery cancelled for order:",
                    event.orderId
                );
            }

            channel.ack(message);

        } catch (error) {
            console.error(
                "Delivery event processing failed:",
                error.message
            );

            channel.nack(message, false, false);
        }
    });

    console.log(
        "Delivery Service listening for order events"
    );
};

module.exports = startConsumer;
