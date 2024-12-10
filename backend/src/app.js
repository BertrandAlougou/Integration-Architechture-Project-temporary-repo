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

// API routes
const apiRouter = require('./routes/api-routes');
app.use('/api', apiRouter); // Use the apiRouter for /api path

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

// Salesman Routes

// Create a salesman with given sid
app.post('/salesman/:sid', async (req, res) => {
    const { sid } = req.params;
    const { firstname, lastname } = req.body;

    if (!firstname || !lastname || !sid) {
        return res.status(400).json({ error: 'firstname, lastname, and sid are required.' });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const existingSalesman = await collection.findOne({ sid });
        if (existingSalesman) {
            return res.status(400).json({ error: 'A salesman with this sid already exists.' });
        }

        await db.collection('salesman').insertOne({
            sid,
            firstname,
            lastname,
            performanceRecords: []
        });

        res.status(201).json({
            message: `Salesman with sid ${sid} inserted successfully`,
            sid: sid
        });
    } catch (err) {
        console.error('Error inserting salesman:', err);
        res.status(400).json({ error: 'Error inserting salesman' });
    }
});

// Create a performance record and add it to a given salesman via sid
app.post('/salesman/:sid/record', async (req, res) => {
    const { sid } = req.params;
    const { year, leadership, openness, behaviour, attitude, communication, integrity } = req.body;

    if (!sid || !year || !leadership || !openness || !behaviour || !attitude || !communication || !integrity) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }

    const record = { year, leadership, openness, behaviour, attitude, communication, integrity };

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');
        const salesman = await collection.findOne({ sid });

        const duplicateRecord = salesman.performanceRecords.find(record => record.year === year);
        if (duplicateRecord) {
            return res.status(409).json({ error: `Performance record for year ${year} already exists.` });
        }

        if (!salesman) {
            return res.status(404).json({ error: 'Salesman with the given sid not found.' });
        }

        await collection.updateOne(
            { sid },
            { $push: { performanceRecords: record } }
        );

        res.status(200).json({
            message: `Performance Record added to Salesman with sid ${sid} successfully`
        });

    } catch (err) {
        console.error('Error inserting performance record:', err);
        res.status(400).json({ error: 'Error inserting performance record' });
    }
});

// Delete a salesman by sid
app.delete('/salesman/:sid', async (req, res) => {
    const { sid } = req.params;

    if (!sid) {
        return res.status(400).json({
            error: 'Sid is missing'
        });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        if (!(await collection.findOne({ sid }))) {
            return res.status(400).json({ error: `Salesman with sid ${sid} not found.` });
        }

        await collection.deleteOne({ sid });
        res.status(200).json({
            message: `Salesman with sid ${sid} deleted successfully`
        });

    } catch (err) {
        res.status(400).json({ error: 'Error deleting salesman' });
    }
});

// Delete a specific performance record by year from a specific salesman
app.delete('/salesman/:sid/record/:year', async (req, res) => {
    const { sid, year } = req.params;

    if (!sid || !year) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(400).json({ error: `Salesman with sid ${sid} not found.` });
        }

        const record = salesman.performanceRecords.find(record => record.year === year);
        if (!record) {
            return res.status(400).json({ error: `Performance record of salesman with sid ${sid} for year ${year} not found.` });
        }

        await collection.updateOne(
            { sid },
            { $pull: { performanceRecords: { year } } }
        );

        res.status(200).json({ message: `Performance record of salesman with sid ${sid} and year ${year} deleted successfully` });
    } catch (err) {
        res.status(400).json({ error: 'Error deleting performance record' });
    }
});

// Delete all performance records of a salesman
app.delete('/salesman/:sid/record', async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({
            error: 'Sid is missing'
        });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(400).json({ error: `Salesman with sid ${sid} not found.` });
        }

        await collection.updateOne(
            { sid },
            { $set: { performanceRecords: [] } }
        );

        res.status(200).json({
            message: `All performance records of salesman with sid ${sid} deleted successfully`
        });
    } catch (err) {
        res.status(400).json({ error: 'Error deleting performance records' });
    }
});

// Get a specific salesman by sid
app.get('/salesman/:sid', async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(400).json({ error: `Salesman with sid ${sid} not found.` });
        }

        res.status(200).json(salesman);
    } catch (err) {
        res.status(400).json({ error: 'Error getting salesman' });
    }
});

//get a specific record of a specific salesman
app.get('/salesman/:sid/record/:year', async (req, res) => {
    const { sid, year } = req.params;
    if(!sid || !year){
        return res.status(400).json({error: 'Parameter is missing'});
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if(!salesman){
            return res.status(400).json({error: 'Salesman with sid ${sid} not found.'});
        }

        const record = salesman.performanceRecords.find(record => record.year === year);
        if(!record){
            return res.status(400).json({error: `Salesman with sid ${sid} has no record of year: ${year}`});
        }

        res.status(200).json(record);

    } catch (err) {
        res.status(400).json({error: 'Error getting Performance Record:', err: err});
    }
});


// Get all salesmen
app.get('/salesmen', async (req, res) => {
    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesmen = await collection.find({}).toArray();

        if (!salesmen || salesmen.length === 0) {
            return res.status(400).json({ error: 'No salesmen in the collection.' });
        }

        res.status(200).json(salesmen);
    } catch (err) {
        res.status(400).json({ error: 'Error getting salesmen' });
    }
});

// Get all performance records of a specific salesman
app.get('/salesman/:sid/records', async (req, res) => {
    const { sid } = req.params;

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(400).json({ error: `Salesman with sid ${sid} not found.` });
        }

        res.status(200).json(salesman.performanceRecords);
    } catch (err) {
        res.status(400).json({ error: 'Error getting performance records' });
    }
});

//Update a salesman
app.patch('/salesman/:sid', async (req, res) => {
    const { sid } = req.params;
    const { firstname, lastname } = req.body;

    if(!sid){
        return res.status(400).json({error: 'Sid is missing'});
    }

    const update = {};
    if(firstname) update.firstname = firstname;
    if(lastname) update.lastname = lastname;

    try{
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if(!salesman){
            return res.status(400).json({error: `Salesman with sid ${sid} not found.`});
        }

        const newFirstname = firstname !== '' && firstname !== undefined ? firstname : salesman.firstname;
        const newLastname = lastname !== '' && lastname !== undefined ? lastname : salesman.lastname;


        collection.updateOne(
            {sid},
            { $set:
                    {
                        firstname: newFirstname,
                        lastname: newLastname
                    }
            }
        );

        res.status(200).json({message: `Salesman with sid ${sid} updated successfully`});
    }catch (err) {
        console.log(err);
        res.status(400).json({error: 'Error updating Salesman:', err: err});
    }
});

//update a specific Performance record of a specific Salesman
app.patch('/salesman/:sid/record/:year', async (req, res) => {
    const { sid, year } = req.params;
    const { leadership, openness, behaviour,
        attitude, communication, integrity} = req.body;

    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if(!salesman){
            return res.status(400).json({error: `Salesman with sid ${sid} not found.`});
        }

        const record = salesman.performanceRecords.findIndex(record => record.year === year);
        console.log(record);
        if(record === -1){
            return res.status(400).json({error: `Salesman with sid ${sid} has no Performance Record of year: ${year}.`});
        }

        const newLeadership = leadership !== '' && leadership !== undefined ? leadership : salesman.performanceRecords.leadership;
        const newOpenness = openness !== '' && openness !== undefined ? openness : salesman.performanceRecords.openness;
        const newBehaviour = behaviour !== '' && behaviour !== undefined ? behaviour : salesman.performanceRecords.behaviour;
        const newAttitude = attitude !== '' && attitude !== undefined ? attitude : salesman.performanceRecords.attitude;
        const newCommunication = communication !== '' && communication !== undefined ? communication : salesman.performanceRecords.communication;
        const newIntegrity = integrity !== '' && integrity !== undefined ? integrity : salesman.performanceRecords.integrity;

        collection.updateOne(
            {sid: sid, "performanceRecords.year" : year},
            {$set: {
                    "performanceRecords.$.leadership": newLeadership,
                    "performanceRecords.$.openness": newOpenness,
                    "performanceRecords.$.behaviour": newBehaviour,
                    "performanceRecords.$.attitude": newAttitude,
                    "performanceRecords.$.communication": newCommunication,
                    "performanceRecords.$.integrity": newIntegrity
                }
            }
        );

        res.status(200).json({
            message: `Performance Record of salesman with sid ${sid} and year ${year} updated successfully`
        });
    } catch(err) {
        console.log(err);
        res.status(400).json({error: 'Error updating Performance Record'});
    }
});



//Orange HRM Express routes
const {getAccessToken, storeBonusSalary, getEmployeeInformation,
        getAllEmployeeInformation, getBonusSalary, deleteBonus} = require('./apis/orange-hrm-api')
//const user = require("./models/User");
const users = require("./data/users");

// directly store a bonus for a specific salesman
app.post('/orangeHRM/bonus/:sid/:year/:value', async (req, res) => {
    const { sid,year,value } = req.params;
    const accessToken = await getAccessToken(users[1].username, users[1].password);

    const bonusSalary = await storeBonusSalary(sid,year,value,accessToken);
    res.status(200).json({bonusSalary});
});

//delete a bonus of a specific salesMan by year
app.delete('/orangeHRM/bonus/:id/:year', async (req, res) => {
    const {id, year} = req.params;
    const accessToken = await getAccessToken(users[1].username, users[1].password);
    const removed = await deleteBonus(id, year, accessToken);

    res.status(200).json({message: `Deleted bonus of salesman with id ${id} and year ${year} successfully.`});
});


//get a bonus of a specific salesman
app.get('/orangeHRM/bonus/:sid', async (req, res) => {
    const { sid } = req.params;
    const accessToken = await getAccessToken(users[1].username, users[1].password);

    const bonusSalary = await getBonusSalary(sid,accessToken);
    res.status(200).json({bonusSalary});
});

//get Salesman Information of a specific salesman
app.get('/orangeHRM/employee/:sid', async (req, res) => {
    const { sid } = req.params;
    const accessToken = await getAccessToken(users[1].username, users[1].password);

    const employee = await getEmployeeInformation(sid,accessToken);
    res.status(200).json({employee});
});

//get all Salesman Information
app.get('/orangeHRM/employee', async (req, res) => {
    const accessToken = await getAccessToken(users[1].username, users[1].password);

    const employees = await getAllEmployeeInformation(accessToken);
    res.status(200).json({employees});
})

// OpenCRX Express Routes
const {getAllAccounts, getAllProducts, getSpecificAccount,
        getAllSalesOrders, getSpecificSalesOrder} = require('./apis/open-crx-api');
// const {getSalesmanInfo} = require("./controllers/salesman-controller");

// get the salesman and accounts from OpenCRX
app.get('/openCRX/data', async (req, res) => {
    const accounts = await getAllAccounts();
    res.status(200).json({accounts});
});

//get all Products
app.get('/openCRX/products', async (req, res) => {
    const products = await getAllProducts();
    res.status(200).json({products});
});

// get Specific salesman or account
app.get('/openCRX/data/:id', async (req, res) => {
    const {id} = req.params;
    const account = await getSpecificAccount(id);
    res.status(200).json({account});
});

// get all Sales Orders
app.get('/openCRX/salesOrder', async (req, res) => {
    const orders = await getAllSalesOrders();
    res.status(200).json({orders});
});

// get specific Sales Order
        app.get('/openCRX/salesOrder/:id', async (req, res) => {
            const {id} = req.params;
            const order = await getSpecificSalesOrder(id);
            res.status(200).json({order});
        });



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

