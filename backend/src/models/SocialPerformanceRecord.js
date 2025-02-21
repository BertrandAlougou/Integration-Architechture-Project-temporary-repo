/**
 * this model specifies the format of the social performance record to be stored in the mongodb
 * @param {int} leadership
 * @param {int} openness
 * @param {int} behaviour
 * @param {int} attitude
 * @param {int} integrity
 * @param {int} year
 */
class SocialPerformanceRecord{
    constructor(leadership,openness,behaviour,attitude,
                communication,integrity,year) {
        this.leadership = leadership;
        this.openness = openness;
        this.behaviour = behaviour;
        this.attitude = attitude;
        this.communication = communication;
        this.integrity = integrity;
        this.year = year;
    }
}

module.exports = SocialPerformanceRecord;