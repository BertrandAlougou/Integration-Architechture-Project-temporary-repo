// This API handles the interaction with the OrangeHRM API

const axios = require('axios');
const qs = require('querystring');
const { apiBaseUrl, oauthCredentials } = require('../../environments/base.js');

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

const getBonusSalary = async(userId, accessToken) => {
    try{
        const res = await axios.get(
            `${apiBaseUrl}/api/v1/employee/${userId}/bonussalary`,
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return res.data;
    }catch (error) {
        console.error(`Error fetching bonus salary of employee with id ${userId}:`, error);
        throw error;
    }
}

const getEmployeeInformation = async (userId, accessToken) => {
    try{
        const res = await axios.get(
            `${apiBaseUrl}/api/v1/employee/${userId}`,
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return res.data;
    }catch (error) {
        console.error(`Error fetching employee with id ${userId}:`, error);
        throw error;
    }
};

const getAllEmployeeInformation = async(accessToken) => {
    try{
        const res = await axios.get(
            `${apiBaseUrl}/api/v1/employee/search`,
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return res.data;
    }catch (error) {
        console.error('Error fetching all employee information:', error);
        throw error;
    }
};

const deleteBonus = async (id,year,accessToken) => {
    try{
        const res = await axios.delete(
            `${apiBaseUrl}/api/v1/employee/${id}/bonussalary?year=${year}`,
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return res.data;
    }catch (error) {
        console.error(`Error deleting bonus salary with year ${year}:`, error);
        throw error;
    }
}

module.exports = { deleteBonus, getAccessToken, storeBonusSalary, getBonusSalary, getEmployeeInformation, getAllEmployeeInformation };
