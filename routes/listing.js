const express= require("express");
const router= express.Router(); 
const wrapAsync=require("../utils/wrapAsync.js");//18.1.require asyncWrap
//18.2.require ExpressError.js class
const ExpressError=require("../utils/ExpressError.js");
//19.require listingSchema, //21.1 reviewSchema
const{ listingSchema}= require("../schema.js");
//6.1 require listing schema
const Listing= require("../models/listing.js");
//require middleware.js loginin 
const {isLoggedIn,isOwner,validateListing}= require("../middleware.js");

//y. require multer 
const multer  = require('multer')
const{storage} = require("../cloudConfig.js");
const upload = multer({ storage });


//controllers folder
const { index } = require("../controllers/listing.js");
const listingController= require("../controllers/listing.js");

//x. combining routers,using router.route for same paths
//for index route and create route
router
.route("/")
.get(wrapAsync(listingController.index))
.post(
isLoggedIn,

upload.single('listing[image]'),
validateListing,
wrapAsync(listingController.createListing)
);

//9.1.new route
router.get("/new",isLoggedIn,listingController.renderNewForm);


//for show,update and delete route(combine req)
router.route("/:id")
.get(wrapAsync(listingController.showListings))
.put(isLoggedIn,
     isOwner,
     upload.single('listing[image]'),
      validateListing,
wrapAsync(listingController.updateListing))
.delete(isLoggedIn,isOwner,listingController.deleteListing);


//10.1. Edit route:(GET req)
router.get("/:id/edit",isLoggedIn,isOwner, listingController.renderEditForm);


module.exports= router;