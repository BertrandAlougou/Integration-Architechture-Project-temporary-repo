/**
 * this model specifies the format of the salesman to be stored in the mongodb
 * @param {string} firstname
 * @param {string} lastname
 * @param {int} sid
 * @param {Array} records
 */
class Salesman{
    constructor(firstname, lastname, sid) {
        this.firstname = firstname;
        this.lastname = lastname;
        this.sid = sid;
        this.records = [];
    }
}

module.exports = Salesman;