//This API handles the interactions with OpenCRX API

const axios = require('axios');

const baseURL = 'https://sepp-crm.inf.h-brs.de/opencrx-rest-CRX';

const credentials = {
    username: 'guest',
    password: 'guest',
}
// Get all accounts (customers and contacts)
const getAllAccounts = async () => {
    const config = {
        header: {
            'Accept': 'application/json',
        },
        auth: credentials
    }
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

module.exports = { getAllAccounts };
