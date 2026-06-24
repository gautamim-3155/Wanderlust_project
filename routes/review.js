const express= require("express");
const router= express.Router({mergeParams:true});
//18.1.require asyncWrap
const wrapAsync=require("../utils/wrapAsync.js");
//18.2.require ExpressError.js class
const ExpressError=require("../utils/ExpressError.js");

//6.1 require listing schema
const Listing= require("../models/listing.js");
//20.2. require review model
const Review= require("../models/review.js");

//validate review
const{validateReview,isLoggedIn, isReviewAuthor}= require("../middleware.js");

//require controllers
const reviewController= require("../controllers/reviews.js");
const review= require("../models/review.js");
// 20.1 POST  review route
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//20.2 Delete Review route
router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.deleteReview));

module.exports= router;