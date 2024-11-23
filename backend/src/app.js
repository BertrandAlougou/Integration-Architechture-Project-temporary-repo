/*
    This file acts as the entrypoint for node.js
 */

const express = require('express');
const cookieSession = require('cookie-session');

const multer = require('multer');
const upload = multer();
const app = express();
const crypto = require('crypto');
const cors = require('cors');

const mongodb = require('mongodb');
const MongoClient = mongodb.MongoClient;

let environment;
if(process.env.NODE_ENV === 'development'){
    environment = require('../environments/environment.js').default;
}else{
    environment = require('../environments/environment.prod.js').default;
}

app.set('environment', environment);

app.use(express.json()); //adds support for json encoded bodies
app.use(express.urlencoded({extended: true})); //adds support url encoded bodies
app.use(upload.array()); //adds support multipart/form-data bodies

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

const apiRouter = require('./routes/api-routes'); //get api-router from routes/api
app.use('/api', apiRouter); //mount api-router at path "/api"
// !!!! attention all middlewares, mounted after the router wont be called for any requests

//preparing database credentials for establishing the connection:
let db_credentials = '';
if(environment.db.username){
    db_credentials = environment.db.username+':'+environment.db.password+'@';
}

MongoClient.connect('mongodb://' + db_credentials + environment.db.host + ':' + environment.db.port + '/?authSource='+environment.db.authSource).then(async dbo =>{ //connect to MongoDb

    const db = dbo.db(environment.db.name);
    await initDb(db); //run initialization function
    app.set('db',db); //register database in the express app

    app.listen(environment.port, () => { //start webserver, after database-connection was established
        console.log('Webserver started.');
    });
});

async function initDb(db){
    if(await db.collection('users').count() < 1){ //if no user exists create admin user
        const userService = require('./services/user-service');
        const User = require("./models/User");

        const adminPassword = environment.defaultAdminPassword;
        await userService.add(db, new User('admin', '', 'admin', '', adminPassword, true));

        console.log('created admin user with password: '+adminPassword);
    }
}

// Create a salesman with given sid
app.post('/salesman/:sid', async (req, res) => {
    const {sid} = req.params;
    const {firstname,lastname} = req.body;

    if(!firstname || !lastname || !sid) {
        return res.status(400).json({error: 'firstname, lastname, and sid are required.'});
    }

    try{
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
    }catch(err){
        res.status(400).json({

        })
        console.error('Error inserting salesman:', err);
    }
});

// Create a performance Record and add it to a given salesman via sid
app.post('/salesman/:sid/record', async (req, res) => {
    const { sid } = req.params;
    const { year, leadership, openness, behaviour,
        attitude, communication, integrity } = req.body;

    if(!sid || !year || !leadership || !openness ||
        !behaviour || !attitude || !communication || !integrity){
        return res.status(400).json({ error: 'Parameter is missing' });
    }

    const record = {year, leadership, openness, behaviour,
        attitude, communication, integrity};

    try{
        const db = req.app.get('db');
        const collection = await db.collection('salesman');
        const salesman = await collection.findOne({ sid });

        const duplicateRecord = salesman.performanceRecords.find(record => record.year === year);
        if (duplicateRecord) {
            return res.status(409).json({ error: `Performance record for year ${year} already exists.` }); // 409 Conflict
        }

        if (!salesman) {
            return res.status(404).json({ error: 'Salesman with the given sid not found.' }); // 404 Not Found
        }

        await collection.updateOne(
            {sid},
            {$push: {performanceRecords: record}}
        );

        res.status(200).json({
            message: `Performance Record added to Salesman with sid ${sid} successfully`
        });

    }catch (err) {
        res.status(400).json({error: 'Error inserting performance Record:', err: err});
    }
});

// delete a salesman by sid
app.delete('/salesman/:sid', async (req, res) => {
    const { sid } = req.params;

    if(!sid){
        return res.status(400).json({
            error: 'Sid is missing'
        });
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        if(!collection.findOne({ sid })){
           return res.status(400).json({error: `Salesman with sid ${sid} not found.`});
        }

        await collection.deleteOne({sid});
        res.status(200).json({
            message: `Salesman with sid ${sid} deleted successfully`
        })

    } catch(err) {
        res.status(400).json({error: 'Error deleting Salesman:', err: err});
    }
});

//delete a specific Performance Record by year from a specific Salesman
app.delete('/salesman/:sid/record/:year', async (req, res) => {
    const {sid, year} = req.params;

    if(!sid || !year){
        return res.status(400).json({error: 'Parameter is missing'});
    }

    try {
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if(!salesman){
            return res.status(400).json({error: `Salesman with sid ${sid} not found.`});
        }

        const record = await salesman.performanceRecords.find(record => record.year === year);
        if (!record) {
            return res.status(400).json({error: `Performance Record of Salesman with sid ${sid} for year ${year} not found.`});
        }

        await collection.updateOne(
            {sid},
            { $pull: {performanceRecords: {year} } }
        );

        res.status(200).json({message: `Performance Record of Salesman with sid ${sid} and year ${year} deleted successfully`});
    } catch(err){
        res.status(400).json({error: 'Error deleting Performance Record:', err: err});
    }
});

//delete all Performance Records of a salesman
app.delete('/salesman/:sid/record', async (req, res) => {
    const { sid } = req.params;
    if(!sid){
        return res.status(400).json({
            error: 'Sid is missing'
        });
    }

    try{
        const db = req.app.get('db');
        const collection = await db.collection('salesman');

        const salesman = await collection.findOne({ sid });
        if(!salesman){
            return res.status(400).json({error: `Salesman with sid ${sid} not found.`});
        }

        await collection.updateOne(
            {sid},
            {$set: {performanceRecords: [] } }
        );

        res.status(200).json({
            message: `All Performance Records of Salesman with sid ${sid} deleted successfully`
        });
    }catch (err) {
        res.status(400).json({error: 'Error deleting Performance Records:', err: err});
    }
});
