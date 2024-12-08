// This API handles the interaction with the OrangeHRM API

const axios = require('axios');
const qs = require('querystring');
const { apiBaseUrl, oauthCredentials } = require('../../environments/environment');

// Function to get access token
const getAccessToken = async (username, password) => {
    const body = qs.stringify({
        client_id: oauthCredentials.clientId,
        client_secret: oauthCredentials.clientSecret,
        grant_type: 'password',
        username: username,
        password: password,
    });

    try {
        const res = await axios.post(`${apiBaseUrl}/oauth/issueToken`, body, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        return res.data['access_token'];
    } catch (error) {
        console.error('Error fetching access token:', error);
        throw error;
    }
};

// Function to store bonus salary
const storeBonusSalary = async (userId, year, value, accessToken) => {
    const body = qs.stringify({ year: year, value: value });
    try {
        const res = await axios.post(
            `${apiBaseUrl}/api/v1/employee/${userId}/bonussalary`,
            body,
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return res.data;
    } catch (error) {
        console.error('Error storing bonus salary:', error);
        throw error;
    }
};

module.exports = { getAccessToken, storeBonusSalary };
