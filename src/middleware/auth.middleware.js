const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

const protectRoute = async( req ,res, next ) => {
    try {

        const token = req.header("Authorization")?.replace("Bearer ", "");

        if(!token) return res.status(400).json({message: "UnAuthorized Users"});

        const decode = jwt.verify(token,process.env.JWT_SECRET);

        const user = await User.findById(decode.userId).select("-password");

        if(!user) return res.status(401).json({message: "Token Is Invalid"});

        req.user = user;
        next();
        
    } catch (error) {
        console.error(error);
        res.status(401).json({message: "Access Denied"});
        
    }
}

module.exports = protectRoute;
