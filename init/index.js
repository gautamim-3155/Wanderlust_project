//1. require packages,models,data
const mongoose= require("mongoose");
const initData= require("./data.js");
const Listing= require("../models/listing.js");
const { object } = require("joi");

//2. connection to DB
const MONGO_URL= "mongodb://127.0.0.1:27017/wanderlust";
main().then(()=>{
    console.log("connected to DB");
}).catch((err)=>{
    console.log(err);
});
async function main() {
    await mongoose.connect(MONGO_URL);
}

//clear old and add new data 
const initDB= async ()=>{
    await Listing.deleteMany({}); //clear old data input
    initData.data= initData.data.map((obj)=>({...obj, owner:"6a116fca2b7a849fc15b5dac"}));
    await Listing.insertMany(initData.data); //insert new data from data.js
    console.log("data was initialized");
}
initDB();  //call fun