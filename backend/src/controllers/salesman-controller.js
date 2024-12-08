// This controller handles the logic for salesman-related requests

const { getAllAccounts } = require('../apis/open-crx-api');
const { getAllEmployees } = require('../apis/orange-hrm-api');

const getSalesmanInfo = async (req, res) => {
    try {
        const accounts = await getAllAccounts();
        const employees = await getAllEmployees();
        res.status(200).json({ accounts, employees });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching data' });
    }
};

module.exports = { getSalesmanInfo };
