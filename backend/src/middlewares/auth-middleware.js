const environment = require('../../environments/environment'); // Load default tenant config
const environmentProd = require('../../environments/environment.prod'); // Load group tenant config



/**
 * this express middleware checks if a user is authenticated or even has admin permissions;
 * otherwise the request gets intercepted and status 401 is returned
 * @param {boolean} beAdmin if true, user needs to be admin
 * @return {(function(*, *, *): void)|*}
 */
exports.checkAuthorization = (beAdmin) => {
    return (req, res, next) => {
        if(req.session.authenticated){ //check if session was marked as authenticated
            if(!beAdmin || req.session.user.isAdmin){ //check if admin-requirement is met
                //next(); //proceed with next middleware or handler
                //return;

                //Tenant selection based oon the X-Tenant-ID header
                const tenantId = req.header('X-Tenant-ID'); // Retrieve tenant ID from header

                //If tenantID is not provided, return a 400 error
                if (!tenantId){
                    return res.status(400).json({error: 'X-Tenant-ID is required'});
                }

                //Select tenant configuration based on tenantId
                if(tenantId === 'admin'){
                    req.tenantConfig = environment; // Use the default admin tenant config
                }else if(tenantId === 'team_8'){
                    req.tenantConfig = environmentProd; // Use the group tenant config
                }else{
                    return res.status(400).json({error: 'Invalid tenant ID'});
                }

                // Validate user credentials against the selected tenant
                const { username, password } = req.body;  // Assuming username and password are passed in the body
                const tenantUsers = req.tenantConfig.tenants[tenantId]?.users;

                if (tenantUsers && tenantUsers.some(user => user.username === username && user.password === password)) {
                    next();  // Proceed if valid credentials are found
                } else {
                    return res.status(401).json({ error: 'Invalid credentials' });  // Unauthorized if credentials are invalid
                }

                next(); // Proceed to the next middleware or handler with the correct tenantConfig
                return;
            }
        }
        res.status(401).send(); //intercept request, if user is not authenticated or does not meet admin requirements
    }
}