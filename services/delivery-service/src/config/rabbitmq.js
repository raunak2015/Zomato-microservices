
const amqp = require("amqplib");

let connection;
let channel;

const EXCHANGE = "zomato_order_events";
const QUEUE = "delivery_order_events";

const connectRabbitMQ = async () => {
    try {
        connection = await amqp.connect(
            process.env.RABBITMQ_URL
        );

        channel = await connection.createChannel();

        await channel.assertExchange(
            EXCHANGE,
            "fanout",
            { durable: true }
        );

        await channel.assertQueue(
            QUEUE,
            { durable: true }
        );

        await channel.bindQueue(
            QUEUE,
            EXCHANGE,
            ""
        );

        console.log(
            "Delivery Service connected to RabbitMQ"
        );

    } catch (error) {
        console.error(
            "Delivery RabbitMQ connection failed:",
            error.message
        );

        process.exit(1);
    }
};

const getChannel = () => channel;

module.exports = {
    connectRabbitMQ,
    getChannel,
    QUEUE
};
