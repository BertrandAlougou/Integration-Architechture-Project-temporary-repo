// Required modules
const express = require('express');
const cookieSession = require('cookie-session');
const multer = require('multer');
const upload = multer();
const app = express();
const crypto = require('crypto');
const cors = require('cors');
const mongodb = require('mongodb');
const MongoClient = mongodb.MongoClient;
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

// Load environment configuration
let environment;
try{
    if (process.env.NODE_ENV === 'development') {
    environment = require('../environments/environment.js').default;
} else {
    environment = require('../environments/environment.prod.js').default;
}
}catch (e) {
    console.log(`Error with Environment: ${e}`);
}

app.set('environment', environment);

// Middleware setup
app.use(express.json()); // Parses JSON bodies
app.use(express.urlencoded({ extended: true })); // Parses URL-encoded bodies
app.use(upload.array()); // Parses multipart form-data
app.use(cookieSession({
    secret: crypto.randomBytes(32).toString('hex'),
    sameSite: false,
    secure: false,
    httpOnly: false
}));
app.use(cors({
    origin: environment.corsOrigins,
    credentials: true
}));

// Mount API routes (for other endpoints)
const apiRouter = require('./routes/api-routes');
app.use('/api', apiRouter); // Use the apiRouter for /api path

//Mount Salesman routes (all salesman CRUD endpoints)
const salesmanRoutes = require('./routes/salesman-routes');
app.use('/salesman', salesmanRoutes);

// Prepare database credentials
let db_credentials = '';
if (environment.db.username) {
    db_credentials = environment.db.username + ':' + environment.db.password + '@';
}

// MongoDB connection setup
MongoClient.connect('mongodb://' + db_credentials + environment.db.host + ':' + environment.db.port + '/?authSource=' + environment.db.authSource).then(async dbo => {
    const db = dbo.db(environment.db.name);
    await initDb(db); // Run initialization function
    app.set('db', db); // Register database in the app

    // Start the web server
    app.listen(environment.port, () => {
        console.log('Webserver started.');
    });
})
.catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(-1); //Stop the app if DB fails to connect
    });

// Database initialization
async function initDb(db) {
    if (await db.collection('users').count() < 1) {
        const userService = require('./services/user-service');
        const User = require("./models/User");

        const adminPassword = environment.defaultAdminPassword;
        await userService.add(db, new User('admin', '', 'admin', '', adminPassword, true));

        console.log('Created admin user with password: ' + adminPassword);
    }
}




// Invoke service to process the users
/*const { processUsers } = require('./services/orange-hrm-service');

const start = async () => {
    await processUsers();
};*/




/*
// Swagger configuration
const swaggerOptions = {
    swaggerDefinition: {
        info: {
            title: 'API Documentation',
            version: '1.0.0',
            description: 'API for handling HRM system interactions',
        },
        servers: [
            {
                url: 'http://localhost:3000',
            },
        ],
    },
    apis: ['./src/routes/*.js'], // Path to the API routes (you can adjust this)
};

// Initialize Swagger documentation
const swaggerDocs = swaggerJsdoc(swaggerOptions);

// Serve Swagger UI at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Your API routes go here
*/

module.exports = app;