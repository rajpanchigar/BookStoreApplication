const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const testConnection = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("❌ Error: MONGO_URI not found in .env file.");
        process.exit(1);
    }

    console.log("Testing connection...");
    console.log("URI (masked):", uri.replace(/:([^@]+)@/, ":****@"));

    try {
        await mongoose.connect(uri);
        console.log("✅ Success! Connected to MongoDB Cluster.");
        process.exit(0);
    } catch (error) {
        console.error("❌ Connection Failed!");
        
        if (error.message.includes("Authentication failed")) {
            console.error("Reason: Incorrect username or password.");
        } else if (error.message.includes("ETIMEDOUT") || error.message.includes("ECONNREFUSED") || error.message.includes("querySrv ETIMEOUT")) {
            console.error("Reason: Network issue or IP not whitelisted in MongoDB Atlas.");
        } else {
            console.error("Error details:", error.message);
        }
        process.exit(1);
    }
};

testConnection();
