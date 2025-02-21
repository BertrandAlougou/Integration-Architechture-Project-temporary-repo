
const environment = {
    production: false,
    port: 8080, //API Server Port
    defaultAdminPassword: '5$c3inw%', // Secure Password
    db: {
        host: '127.0.0.1', // local host
        port: 27017, // Default MongoDB Port
        username: '',
        password: '',
        authSource: 'admin', // Authentication database is enabled
        name: 'intArch', // DB name
    },
    corsOrigins: ['http://localhost:4200'] //Allowed CORS origins

};

exports.default = environment;
