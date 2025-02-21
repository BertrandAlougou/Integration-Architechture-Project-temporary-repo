//This API handles the interactions with OpenCRX API

const axios = require('axios');

const baseURL = 'https://sepp-crm.inf.h-brs.de/opencrx-rest-CRX';

const credentials = {
    username: 'guest',
    password: 'guest',
}

const config = {
    header: {
        'Accept': 'application/json',
    },
    auth: credentials
}
// Get all accounts (customers and contacts)
const getAllAccounts = async () => {
    try {
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.account1/provider/CRX/segment/Standard/account`,
            config
        );
        return response.data.objects;
    } catch (error) {
        console.error('Error fetching OpenCRX accounts:', error);
        throw error;
    }
};

const getSpecificAccount = async (id) => {
    try{
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.account1/provider/CRX/segment/Standard/account/${id}`,
            config
        );
        return response.data;
    }catch (error) {
        console.error(`Error fetching OpenCRX account with id ${id}`, error);
        throw error;
    }
}

const getAllProducts = async () => {
    try{
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.product1/provider/CRX/segment/Standard/product`,
            config
        );
        return response.data.objects;
    }catch (error) {
        console.error('Error fetching OpenCRX products', error);
        throw error;
    }
}

const getAllSalesOrders = async () => {
    try{
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.contract1/provider/CRX/segment/Standard/salesOrder`,
            config
        );
        return response.data;
    }catch (error) {
        console.error(`Error fetching OpenCRX sales orders`, error);
        throw error;
    }
}

const getSpecificSalesOrder = async (id) => {
    try {
        const encodedId = encodeURIComponent(id); // URL encode the ID
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.contract1/provider/CRX/segment/Standard/salesOrder/${encodedId}`,
            config
        );
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            // Handle AxiosError specifically
            const status = error.response ? error.response.status : 'Unknown';
            const message = error.message;
            console.error(`Error fetching OpenCRX sales order with id ${id}, Status: ${status}, Message: ${message}`);
            throw new Error(`OpenCRX API Error: Status: ${status}, Message: ${message}`);
        } else {
            console.error(`Error fetching OpenCRX sales order with id ${id}`, error);
            throw error;
        }
    }
};

module.exports = { getAllAccounts, getSpecificAccount, getAllProducts, getAllSalesOrders, getSpecificSalesOrder };
