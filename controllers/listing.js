const axios = require("axios");

const Listing= require("../models/listing");

//listing/index route
// module.exports.index= async(req,res)=>{
//     const allListings= await Listing.find({});
//     res.render("listings/index",{allListings});
// };


module.exports.index = async (req, res) => {
    const { search, category } = req.query;

    let filter = {};

    // Better destination search
    
// Improved destination search
if (search && search.trim()) {
    const searchTerm = search.trim();

    // First check exact country matches
    const exactCountry = await Listing.find({
        country: new RegExp(
            "^" + searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
            "i"
        )
    });

    if (exactCountry.length > 0) {
        filter.country = new RegExp(
            "^" + searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
            "i"
        );
    } else {
        // Otherwise search title, location and description
        const regex = new RegExp(
            searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i"
        );

        filter.$or = [
            { title: regex },
            { location: regex },
            { description: regex }
        ];
    }
}


    // Category filtering
    const categories = {
        rooms: ["room", "loft", "apartment", "flat", "suite"],
        "iconic-cities": ["city", "downtown", "tokyo", "dubai"],
        beaches: ["beach", "coast", "ocean", "island", "malibu"],
        mountains: ["mountain", "cabin", "alps", "aspen", "banff"],
        arctic: ["arctic", "snow", "ice", "ski", "chalet"],
        farm: ["farm", "rustic", "cottage", "countryside"],
        camping: ["camping", "camp", "treehouse", "forest"],
        domes: ["dome", "igloo", "geodesic"],
        boating: ["boat", "boating", "lake", "kayak", "overwater"]
    };

    if (category && categories[category]) {
        const regex = new RegExp(
            categories[category].join("|"),
            "i"
        );

        const categoryCondition = {
            $or: [
                { title: regex },
                { description: regex },
                { location: regex },
                { country: regex }
            ]
        };

        filter.$and = [
            ...(filter.$and || []),
            categoryCondition
        ];
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        search: search || "",
        selectedCategory: category || ""
    });
};



//listings/new route
module.exports.renderNewForm= (req,res)=>{
    res.render("listings/new.ejs");
};

//listings/show route
module.exports.showListings = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", {
    listing,
    mapToken: process.env.MAPTILER_KEY
});
};

//listings/create route
module.exports.createListing = async(req,res,next)=>{

    let location = req.body.listing.location;

    let response = await axios.get(
`https://api.maptiler.com/geocoding/${location}.json?key=${process.env.MAPTILER_KEY}`
    );

    let coordinates =
    response.data.features[0].center;

    let url = req.file.path;

    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    newListing.image = { url, filename };

    newListing.geometry = {
        type: "Point",
        coordinates: coordinates,
    };

    await newListing.save();

    req.flash("success", "New Listing Created!");

    res.redirect("/listings");
};

//listing/edit route
module.exports.renderEditForm= async (req,res)=>{ //first extract id for real value
     let {id}= req.params;
    const listing= await Listing.findById(id);
     if(!listing){
        req.flash("error", "Listing you are trying to access does not exists!");
        res.redirect("/listings");
    }
    let originalImageUrl= listing.image.url;
    originalImageUrl= originalImageUrl.replace("/upload", "/upload/e_blur:100,w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

//listing/update route
module.exports.updateListing = async(req,res)=>{
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true }
    );

    // update coordinates when location changes
    let response = await axios.get(
`https://api.maptiler.com/geocoding/${req.body.listing.location}.json?key=${process.env.MAPTILER_KEY}`
    );
    listing.geometry = {
        type: "Point",
        coordinates: response.data.features[0].center,
    };
    console.log(response.data.features[0].center);
    console.log(listing.geometry);

    // update image if uploaded
    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }

    // ALWAYS save
    await listing.save();

    req.flash("success", "Listing Updated!");

    res.redirect(`/listings/${id}`);
};
//listing/delete route 
module.exports.deleteListing=async(req,res)=>{
     let {id} = req.params;
     let deletedListing= await Listing.findByIdAndDelete(id);
     console.log(deletedListing);
     req.flash("success", "Listing Deleted!"); //flash msg
     res.redirect("/listings");

};