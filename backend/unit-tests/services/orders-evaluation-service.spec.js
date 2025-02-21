// unit-tests/services/orders-evaluation-service.spec.js
const chai = require('chai');
const expect = chai.expect;
chai.use(require('chai-as-promised'));
const sinon = require('sinon');

const { initMockedMongoDB, resetMockedMongoDB, closeMockedMongoDB } = require('../support/mongodb-mocking');
const ordersEvaluationService = require('../../src/services/orders-evaluation-service');
const openCrxApi = require('../../src/apis/open-crx-api');

//const axios = require('axios');

describe('orders-evaluation-service unit-tests', function () {
    let db;
    let getAllSalesOrdersStub, getSpecificSalesOrderStub, getAllProductsStub, getSpecificAccountStub;

    before(async function () {
        db = await initMockedMongoDB();
    });

    afterEach(function () {
        resetMockedMongoDB(db);
        sinon.restore(); // Restore stubs after each test
    });

    after(function () {
        closeMockedMongoDB(db);
    });

    describe('getOrdersForSalesman', function () {
        it('should fetch and calculate orders correctly', async function () {
            // Mock OpenCRX API calls to throw AxiosError
            getAllSalesOrdersStub = sinon.stub(openCrxApi, 'getAllSalesOrders').resolves({
                objects: [{ identity: 'order1' }, { identity: 'order2' }]
            });
            getSpecificSalesOrderStub = sinon.stub(openCrxApi, 'getSpecificSalesOrder');
            getSpecificSalesOrderStub.withArgs('order1').resolves({
                product: { identity: 'product1' },
                customer: { identity: 'account1' },
                quantity: 2
            });
            getSpecificSalesOrderStub.withArgs('order2').resolves({
                product: { identity: 'product2' },
                customer: { identity: 'account2' },
                quantity: 3
            });
            getAllProductsStub = sinon.stub(openCrxApi, 'getAllProducts').resolves({
                objects: [
                    { identity: 'product1', name: 'Product A' },
                    { identity: 'product2', name: 'Product B' }
                ]
            });
            getSpecificAccountStub = sinon.stub(openCrxApi, 'getSpecificAccount');
            getSpecificAccountStub.withArgs('account1').resolves({
                fullName: 'Client X',
                rating: { value: 5 } // Excellent
            });
            getSpecificAccountStub.withArgs('account2').resolves({
                fullName: 'Client Y',
                rating: { value: 4 } // Very Good
            });

            const orders = await ordersEvaluationService.getOrdersForSalesman('salesman123');

            expect(orders).to.deep.equal([
                { product: 'Product A', client: 'Client X', ranking: 'excellent', items: 2, bonus: 70 },
                { product: 'Product B', client: 'Client Y', ranking: 'very good', items: 3, bonus: 75 }
            ]);
        });

        it('should handle API errors', async function () {
            // Mock API call to throw an error
            getAllSalesOrdersStub = sinon.stub(openCrxApi, 'getAllSalesOrders').rejects(new Error('API Error'));

            await expect(ordersEvaluationService.getOrdersForSalesman('salesman123')).to.be.rejectedWith(Error, 'API Error');
        });
    });

    describe('calculateTotalOrderBonus', function () {
        it('should calculate total bonus correctly', function () {
            const orders = [
                { bonus: 70 },
                { bonus: 75 }
            ];
            const totalBonus = ordersEvaluationService.calculateTotalOrderBonus(orders);
            expect(totalBonus).to.equal(145);
        });
    });
});