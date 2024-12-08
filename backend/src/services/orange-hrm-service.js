// backend/src/services/orange-hrm-service.js
const { getAccessToken, storeBonusSalary } = require('../apis/orange-hrm-api');
const users = require('../data/users'); // Import your user data from a separate file

const processUsers = async () => {
    for (const user of users) {
        const accessToken = await getAccessToken(user.username, user.password);
        const userId = users.indexOf(user) + 1; // Example: Using index + 1 as userId
        await storeBonusSalary(userId, 2024, 2000, accessToken); // Store bonus salary for each user
    }
};

module.exports = { processUsers };
