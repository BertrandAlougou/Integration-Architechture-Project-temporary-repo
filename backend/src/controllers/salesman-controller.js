// This controller handles the logic for salesman-related requests

const { getAllAccounts } = require('../apis/open-crx-api');
const { getAllEmployees } = require('../apis/orange-hrm-api');
const  ordersEvaluationService  = require('../services/orders-evaluation-service');
const { getAccessToken, storeBonusSalary } = require('../apis/orange-hrm-api');

// Existing function for fetching external data
const getSalesmanInfo = async (req, res) => {
    try {
        const accounts = await getAllAccounts();
        const employees = await getAllEmployees();
        res.status(200).json({ accounts, employees });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching data' });
    }
};



/**
 * Create a new salesman.
 */
const createSalesman = async (req, res) => {
    const { sid } = req.params;
    const { firstname, lastname } = req.body;
    if (!firstname || !lastname || !sid) {
        return res.status(400).json({ error: 'firstname, lastname, and sid are required.' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const existingSalesman = await collection.findOne({ sid });
        if (existingSalesman) {
            return res.status(400).json({ error: 'A salesman with this sid already exists.' });
        }
        await collection.insertOne({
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
};

/**
 * Add a performance record for a salesman.
 */
const addPerformanceRecord = async (req, res) => {
    const { sid } = req.params;
    const { year, leadership, openness, behaviour, attitude, communication, integrity } = req.body;
    if (!sid || !year || !leadership || !openness || !behaviour || !attitude || !communication || !integrity) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }
    const record = { year, leadership, openness, behaviour, attitude, communication, integrity };
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: 'Salesman with the given sid not found.' });
        }
        // Check if a record for the same year already exists
        const duplicateRecord = salesman.performanceRecords.find(r => r.year === year);
        if (duplicateRecord) {
            return res.status(409).json({ error: `Performance record for year ${year} already exists.` });
        }
        await collection.updateOne({ sid }, { $push: { performanceRecords: record } });
        res.status(200).json({ message: `Performance record added for salesman with sid ${sid} successfully` });
    } catch (err) {
        console.error('Error inserting performance record:', err);
        res.status(400).json({ error: 'Error inserting performance record' });
    }
};

/**
 * Get a specific salesman by sid.
 */
const getSalesman = async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        res.status(200).json(salesman);
    } catch (err) {
        res.status(400).json({ error: 'Error getting salesman' });
    }
};

/**
 * Get a specific performance record for a salesman by year.
 */
const getPerformanceRecord = async (req, res) => {
    const { sid, year } = req.params;
    if (!sid || !year) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        const record = salesman.performanceRecords.find(r => r.year === year);
        if (!record) {
            return res.status(404).json({ error: `No performance record for year ${year} found for salesman with sid ${sid}.` });
        }
        res.status(200).json(record);
    } catch (err) {
        res.status(400).json({ error: 'Error getting performance record' });
    }
};

/**
 * Get all salesmen.
 */
const getAllSalesmen = async (req, res) => {
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesmen = await collection.find({}).toArray();
        if (!salesmen || salesmen.length === 0) {
            return res.status(404).json({ error: 'No salesmen found.' });
        }
        res.status(200).json(salesmen);
    } catch (err) {
        res.status(400).json({ error: 'Error getting salesmen' });
    }
};

/**
 * Get all performance records for a specific salesman.
 */
const getAllPerformanceRecords = async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        res.status(200).json(salesman.performanceRecords);
    } catch (err) {
        res.status(400).json({ error: 'Error getting performance records' });
    }
};

/**
 * Update a salesman's master data (firstname, lastname).
 */
const updateSalesman = async (req, res) => {
    const { sid } = req.params;
    const { firstname, lastname } = req.body;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        const newFirstname = (firstname !== '' && firstname !== undefined) ? firstname : salesman.firstname;
        const newLastname = (lastname !== '' && lastname !== undefined) ? lastname : salesman.lastname;
        await collection.updateOne({ sid }, { $set: { firstname: newFirstname, lastname: newLastname } });
        res.status(200).json({ message: `Salesman with sid ${sid} updated successfully` });
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error updating salesman' });
    }
};

/**
 * Update a specific performance record for a salesman.
 */
const updatePerformanceRecord = async (req, res) => {
    const { sid, year } = req.params;
    const { leadership, openness, behaviour, attitude, communication, integrity } = req.body;
    if (!sid || !year) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        const recordIndex = salesman.performanceRecords.findIndex(r => r.year === year);
        if (recordIndex === -1) {
            return res.status(404).json({ error: `No performance record for year ${year} found for salesman with sid ${sid}.` });
        }
        // Build updated record; fallback to existing values if none provided
        const updatedRecord = {
            year,
            leadership: (leadership !== '' && leadership !== undefined) ? leadership : salesman.performanceRecords[recordIndex].leadership,
            openness: (openness !== '' && openness !== undefined) ? openness : salesman.performanceRecords[recordIndex].openness,
            behaviour: (behaviour !== '' && behaviour !== undefined) ? behaviour : salesman.performanceRecords[recordIndex].behaviour,
            attitude: (attitude !== '' && attitude !== undefined) ? attitude : salesman.performanceRecords[recordIndex].attitude,
            communication: (communication !== '' && communication !== undefined) ? communication : salesman.performanceRecords[recordIndex].communication,
            integrity: (integrity !== '' && integrity !== undefined) ? integrity : salesman.performanceRecords[recordIndex].integrity
        };
        await collection.updateOne(
            { sid, "performanceRecords.year": year },
            { $set: { "performanceRecords.$": updatedRecord } }
        );
        res.status(200).json({ message: `Performance record for year ${year} updated successfully for salesman with sid ${sid}.` });
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error updating performance record' });
    }
};

/**
 * Delete a salesman by sid.
 */
const deleteSalesman = async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        await collection.deleteOne({ sid });
        res.status(200).json({ message: `Salesman with sid ${sid} deleted successfully` });
    } catch (err) {
        res.status(400).json({ error: 'Error deleting salesman' });
    }
};

/**
 * Delete a specific performance record for a salesman.
 */
const deletePerformanceRecord = async (req, res) => {
    const { sid, year } = req.params;
    if (!sid || !year) {
        return res.status(400).json({ error: 'Parameter is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        const record = salesman.performanceRecords.find(r => r.year === year);
        if (!record) {
            return res.status(404).json({ error: `No performance record for year ${year} found for salesman with sid ${sid}.` });
        }
        await collection.updateOne({ sid }, { $pull: { performanceRecords: { year } } });
        res.status(200).json({ message: `Performance record for year ${year} deleted successfully for salesman with sid ${sid}.` });
    } catch (err) {
        res.status(400).json({ error: 'Error deleting performance record' });
    }
};

/**
 * Delete all performance records for a salesman.
 */
const deleteAllPerformanceRecords = async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Sid is missing' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        await collection.updateOne({ sid }, { $set: { performanceRecords: [] } });
        res.status(200).json({ message: `All performance records deleted successfully for salesman with sid ${sid}.` });
    } catch (err) {
        res.status(400).json({ error: 'Error deleting all performance records' });
    }
};

/**
 * Generate a bonus computation sheet for a salesman (MVP requirement).
 * Retrieves the latest performance record, computes bonus for each criterion,
 * and returns master data along with bonus details.
 */
const getBonusSheet = async (req, res) => {
    const { sid } = req.params;
    if (!sid) {
        return res.status(400).json({ error: 'Salesman ID (sid) is required.' });
    }
    try {
        const db = req.app.get('db');
        const collection = db.collection('salesman');
        const salesman = await collection.findOne({ sid });
        const orders = await ordersEvaluationService.getOrdersForSalesman(sid);
        const orderBonus = ordersEvaluationService.calculateTotalOrderBonus(orders);

        if (!salesman) {
            return res.status(404).json({ error: `Salesman with sid ${sid} not found.` });
        }
        if (!salesman.performanceRecords || salesman.performanceRecords.length === 0) {
            return res.status(400).json({ error: `No performance records found for salesman with sid ${sid}.` });
        }
        // Assuming the records are stored in chronological order,
        // we select the latest record.
        const latestRecord = salesman.performanceRecords[salesman.performanceRecords.length - 1];
        const bonusComputation = {
            leadership: computeBonus(latestRecord.leadership),
            openness: computeBonus(latestRecord.openness),
            behaviour: computeBonus(latestRecord.behaviour),
            attitude: computeBonus(latestRecord.attitude),
            communication: computeBonus(latestRecord.communication),
            integrity: computeBonus(latestRecord.integrity)
        };
        const masterData = {
            sid: salesman.sid,
            firstname: salesman.firstname,
            lastname: salesman.lastname,
            department: salesman.department || "N/A",
            performanceYear: latestRecord.year
        };

        const totalBonus = Object.values(bonusComputation).reduce((a, b) => a + b, 0) + orderBonus;
        //const accessToken = await getAccessToken("alougou_ngasse", "*Safb02da42Demo$"  );
        await storeBonusSalary(salesman.sid, totalBonus);
        res.status(200).json({
            masterData,
            bonus: bonusComputation,
            performanceRecord: latestRecord,
            orderBonus,
            totalBonus
            //accessToken
        });
    } catch (error) {
        console.error('Error computing bonus:', error);
        res.status(500).json({ message: 'Error computing bonus' });
    }
};


module.exports = {
    createSalesman,
    addPerformanceRecord,
    getSalesman,
    getPerformanceRecord,
    getAllSalesmen,
    getAllPerformanceRecords,
    updateSalesman,
    updatePerformanceRecord,
    deleteSalesman,
    deletePerformanceRecord,
    deleteAllPerformanceRecords,
    getBonusSheet,
    getSalesmanInfo
};
