const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const router = express.Router();
const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "15d" });
}

router.post("/register", async (req, res) => {

    try {

        const { email, username, password } = req.body;

        if (!email || !username || !password) {
            return res.status(400).json({ message: "All Fields Are Required" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password Length Must Be > 6" });
        }

        if (username.length < 3) {
            return res.status(400).json({ message: "Username Must Be > 3" });
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({ message: "User Already Exists " });
        }

        const profileImage = `https://api.dicebear.com/9.x/initials/svg?seed=${username}`;

        const salt = await bcrypt.genSalt(10);
        const hashpassword = await bcrypt.hash(req.body.password, salt);

        const user = new User({
            email,
            username,
            password: hashpassword,
            profileImage: profileImage,
            createdAt: new Date(), 
        });

        await user.save();

        const token = generateToken(user._id);

        res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                createdAt: user.createdAt,
            }
        });
    } catch (error) {
        console.log("Register Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

router.post("/login", async(req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(404).send({ message: "All Fields Are Required" });
        }

        const user = await User.findOne({ email });
        if(!user) return res.status(404).send({ message: "Invaild Credentials" });

        const isMatch = await bcrypt.compare(password,user.password);

        if(!isMatch){
            return res.status(400).send({ message: "Invalid Credentials" });
        }


        const token = generateToken(user._id);

        res.status(200).json({
            token,
            user:{
                id: user._id,
                username: user.username,
                email:user.email,
                profileImage:user.profileImage,
                createdAt: user.createdAt,
            },
        });

    } catch (error) {
        console.log("Login Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }

});

module.exports = router;
