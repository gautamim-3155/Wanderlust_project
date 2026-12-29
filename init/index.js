
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config({
    path: require("path").join(__dirname, "..", ".env")
});

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

async function initDB() {
    try {
        await mongoose.connect(process.env.ATLASDB_URL);
        console.log("Connected to Wanderlust MongoDB Atlas");

        const existingCount = await Listing.countDocuments();

        if (existingCount > 0) {
            console.log(`Database already contains ${existingCount} listings.`);
            console.log("Stopping to prevent duplicate or accidental data changes.");
            return;
        }

        await Listing.insertMany(initData.data);

        console.log(`${initData.data.length} sample listings inserted successfully!`);

    } catch (err) {
        console.error("Database initialization failed:", err.message);
    } finally {
        await mongoose.disconnect();
    }
}

initDB();
