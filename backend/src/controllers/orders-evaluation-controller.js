// backend/src/controllers/orders-evaluation-controller.js
const ordersEvaluationService = require('../services/orders-evaluation-service');

const getOrders = async (req, res) => {
    try {
        const salesmanId = req.params.sid;
        const orders = await ordersEvaluationService.getOrdersForSalesman(salesmanId);
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
};

module.exports = { getOrders };