//This API handles the interactions with OpenCRX API

const axios = require('axios');
const { getOpenCRXAuthConfig } = require('../services/auth-service');

const baseURL = 'https://sepp-crm.inf.h-brs.de/opencrx-rest-CRX';

// Get all accounts (customers and contacts)
const getAllAccounts = async () => {
    try {
        const response = await axios.get(
            `${baseURL}/org.opencrx.kernel.account1/provider/CRX/segment/Standard/account`,
            getOpenCRXAuthConfig()
        );
        return response.data.objects;
    } catch (error) {
        console.error('Error fetching OpenCRX accounts:', error);
        throw error;
    }
};

module.exports = { getAllAccounts };
