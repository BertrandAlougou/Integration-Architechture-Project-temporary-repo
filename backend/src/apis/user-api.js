/**
 * endpoint, which returns information about the user, which is currently authenticated
 * @param req express request
 * @param res express response
 * @return {Promise<void>}
 */
exports.getSelf = async function(req, res){
    res.send(req.session.user); //retrieve userdata of authenticated user from session and return it
}


/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get a list of users
 *     responses:
 *       200:
 *         description: A list of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   team:
 *                     type: string
 */
/*app.get('/users', (req, res) => {
    const users = [
        { id: 1, username: 'fahlen', firstName: 'Jason', lastName: 'Fahlen', team: 'Team 8' },
        { id: 2, username: 'alougou_ngasse', firstName: 'Jean Bertrand', lastName: 'Alougou Ngasse', team: 'Team 8' },
    ];
    res.json(users);
});*/
