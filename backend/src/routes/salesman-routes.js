// salesman-routes.js
const express = require('express');
const router = express.Router();
const salesmanController = require('../controllers/salesman-controller');

// Create a salesman with given sid
router.post('/:sid', salesmanController.createSalesman);

// Create a performance record for a salesman
router.post('/:sid/record', salesmanController.addPerformanceRecord);

// Get a specific salesman by sid
router.get('/:sid', salesmanController.getSalesman);

// Get a specific performance record by year
router.get('/:sid/record/:year', salesmanController.getPerformanceRecord);

// Get all salesmen
router.get('/', salesmanController.getAllSalesmen);

// Get all performance records of a salesman
router.get('/:sid/records', salesmanController.getAllPerformanceRecords);

// Update a salesman
router.patch('/:sid', salesmanController.updateSalesman);

// Update a performance record of a salesman
router.patch('/:sid/record/:year', salesmanController.updatePerformanceRecord);

// Delete a salesman
router.delete('/:sid', salesmanController.deleteSalesman);

// Delete a specific performance record
router.delete('/:sid/record/:year', salesmanController.deletePerformanceRecord);

// Delete all performance records of a salesman
router.delete('/:sid/record', salesmanController.deleteAllPerformanceRecords);

// Bonus sheet endpoint (if implementing MVP bonus computation)
router.get('/:sid/bonus', salesmanController.getBonusSheet);

module.exports = router;
