
const environment = {
    production: false,
    port: 8080,
    defaultAdminPassword: '5$c3inw%',
    db: {
        host: '127.0.0.1',
        port: 27017,
        username: '',
        password: '',
        authSource: 'admin',
        name: 'intArch',
    },
    corsOrigins: ['http://localhost:4200'],

};

module.exports = {
    apiBaseUrl: 'https://sepp-hrm.inf.h-brs.de/symfony/web/index.php',
    oauthCredentials: {
        clientId: 'api_oauth_id',
        clientSecret: 'oauth_secret',
    },
};

exports.default = environment;
