const Listing= require("./models/listing");
const Review= require("./models/review");
//18.2.require ExpressError.js class
const ExpressError=require("./utils/ExpressError.js");
//19.require listingSchema, //21.1 reviewSchema
const{ listingSchema,reviewSchema}= require("./schema.js");


module.exports.isLoggedIn= (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl= req.originalUrl //redirect to original requested url
        req.flash("error", "You must be logged in to create listing!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl= (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl= req.session.redirectUrl;
    }
    next();
};

//19.2 validate listing mdwr joi
module.exports.validateListing= (req,res,next)=>{
   let{error}= listingSchema.validate(req.body);
        if(error){
            let errMsg=error.details.map((el)=>el.message).join(",");
            throw new ExpressError(400, errMsg);
        }else{
            next();
        }
};

//21.2 validate review mdwr joi
module.exports.validateReview= (req,res,next)=>{
   let{error}= reviewSchema.validate(req.body);
        if(error){
            let errMsg=error.details.map((el)=>el.message).join(",");
            throw new ExpressError(400, errMsg);
        }else{
            next();
        }
};

module.exports.isOwner=async(req,res,next)=>{
     let {id} = req.params;
    let listing= await Listing.findById(id); //for authorization
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error", "You dont have access to edit");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.isReviewAuthor=async(req,res,next)=>{
     let {id, reviewId} = req.params;
    let review= await Review.findById(reviewId); //for authorization
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
}