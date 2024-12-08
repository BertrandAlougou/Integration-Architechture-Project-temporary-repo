
const environment = {
    production: true,
    port: 8080,
    defaultAdminPassword: 'c3uz#3zd',
    db: {
        host: 'iar-mongo.inf.h-brs.de',
        port: 27017,
        username: 'team_8',
        password: 'team_8!',
        authSource: 'team_8',
        name: 'team_8',
    },
    corsOrigins: [
        'https://iar-frontend.inf.h-brs.de'
    ],
    tenants: {
        team_8: {
            users: [
                { username: 'fahlen', password: '*Safb02da42Demo$' },
                { username: 'alougou_ngasse', password: '*Safb02da42Demo$' },
            ],
            orangeHRM: {
                baseUrl: 'https://orangehrm.team8.com', // Update with the production OrangeHRM instance URL
            },
        },
    },
};

exports.default = environment;
