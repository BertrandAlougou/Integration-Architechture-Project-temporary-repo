//orders-evaluation service
const { getAllSalesOrders, getSpecificSalesOrder, getAllProducts, getSpecificAccount } = require('../apis/open-crx-api');
const axios = require('axios');

const rankingMultipliers = {
    "excellent": 35,
    "very good": 25,
    "good": 8,
};

const calculateOrderBonus = (ranking, items) => {
    const multiplier = rankingMultipliers[ranking.toLowerCase()] || 1;
    return items * multiplier;
};

const calculateTotalOrderBonus = (orders) => {
    return orders.reduce((total, order) => total + order.bonus, 0);
};

const getOrdersForSalesman = async (salesmanId) => {
    try {
        const salesOrders = await getAllSalesOrders();
        const relevantOrders = salesOrders.objects.filter(order => {
            // Filter orders based on salesmanId (you might need to adjust this logic)
            // Example: order.assignedTo === salesmanId
            return true; // Replace with the actual filtering logic.
        });



        const orders = [];
        for (const order of relevantOrders) {
            const specificOrder = await getSpecificSalesOrder(order.identity);
            const product = await getAllProducts();
            const specificProduct = product.objects.find(p => p.identity === specificOrder.product.identity);
            const account = await getSpecificAccount(specificOrder.customer.identity);
            const ranking = account.rating.value; // Assuming rating maps to ranking
            const rankingString = ranking === 5 ? "excellent" : ranking === 4 ? "very good" : "good"; //Adjust to your mapping
            const bonus = calculateOrderBonus(rankingString, specificOrder.quantity);
            orders.push({
                product: specificProduct.name,
                client: account.fullName,
                ranking: rankingString,
                items: specificOrder.quantity,
                bonus: bonus,
            });
        }
        return orders;

    }  catch (error) {
        if (axios.isAxiosError(error)) {
            // Handle AxiosError specifically
            throw new Error(`OpenCRX API Error: ${error.message}, Status: ${error.response ? error.response.status : 'Unknown'}`);
        } else {
            // Handle other errors
            console.error('Error fetching orders:', error);
            throw error;
        }
    }
};

module.exports = { getOrdersForSalesman, calculateTotalOrderBonus };