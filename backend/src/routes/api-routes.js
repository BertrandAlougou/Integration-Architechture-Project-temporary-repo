const express = require('express');
const router = express.Router();
const {checkAuthorization} = require('../middlewares/auth-middleware'); // auth middleware

/*
    In this file is the routing for the REST-endpoints under /api managed
 */

const authApi = require('../apis/auth-api'); //api-endpoints are loaded from separate files
router.post('/login', authApi.login); //the function decides which request type should be accepted
router.delete('/login', checkAuthorization(),authApi.logout); //middlewares can be defined in parameters
router.get('/login', authApi.isLoggedIn); //the function, which handles requests is specified as the last parameter

const userApi = require('../apis/user-api');
router.get('/user', checkAuthorization(true), userApi.getSelf);

const peopleDemoApi = require('../apis/people-demo-api');
router.get('/people', checkAuthorization(), peopleDemoApi.getPeople);

// HRM-specific data (Salesmen) using team_8 tenant
const { getSalesmanInfo } = require('../controllers/salesman-controller');
// Route to get salesman information
router.get('/salesman', getSalesmanInfo);

module.exports = router;
