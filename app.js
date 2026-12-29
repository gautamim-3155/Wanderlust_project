const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
console.log("APP STARTED");
//require .env
if(process.env.NODE_ENV!="production"){
  require('dotenv').config();
}

//1 require packages
const express= require("express");
const app= express();
const mongoose= require("mongoose");
const Listing= require("./models/listing.js");//6.1 require listing schema
//7.2 require path to add data from terminal to frontend 
const path= require("path");
//10.2.require methodoverride for put req(edit route)
const methodOverride= require("method-override");
const ejsMate= require("ejs-mate");//12. require ejs-mate
const wrapAsync=require("./utils/wrapAsync.js");//18.1.require asyncWrap
//18.2.require ExpressError.js class
const ExpressError=require("./utils/ExpressError.js");
//19.require listingSchema, //21.1 reviewSchema
const{ listingSchema,reviewSchema}= require("./schema.js");
const Review= require("./models/review.js");//20.2. require review model
//22 require express-session
const session= require("express-session");
const { MongoStore } = require("connect-mongo");

//23 require connect-flash
const flash= require("connect-flash");

//24. passport-local
const passport= require("passport");
const LocalStrategy= require("passport-local");
const User= require("./models/user.js");

//21.require listing.js router 
const listingsRouter= require("./routes/listing.js");
//require review.js router 
const reviewRouter= require("./routes/review.js");
//require user.js router 
const userRouter= require("./routes/user.js");

//4.mongoose url connection code
//const MONGO_URL= "mongodb://127.0.0.1:27017/wanderlust";
// MongoDB connection
const dbUrl = process.env.ATLASDB_URL;

const clientPromise = mongoose.connect(dbUrl)
    .then(() => {
        console.log("Connected to Wanderlust MongoDB Atlas");
        return mongoose.connection.getClient();
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err);
        throw err;
    });

//7.3. set view engine,and path.join
app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));
//8.2 to parsedata
app.use(express.urlencoded({extended:true}));
//10.3 to use methodoverride for edit route(PUT req)
app.use(methodOverride("_method"));
//12.2 use ejs-locals for all ejs templates:
app.engine('ejs', ejsMate);
//13use css file  inside public folder
app.use(express.static(path.join(__dirname, "/public")));

//mongo session
const store = MongoStore.create({
    clientPromise,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.error("ERROR in MONGO SESSION STORE:", err);
});

//22.1 use express-session
const sessionOptions= {
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized: true,
    cookie:{
      expires: Date.now() + 7*24*60*60*1000 ,
      maxAge:7*24*60*60*1000 ,
      httpOnly: true, //for security (prevent crossscripting attacks)
    },
};

//3. basic api
// app.get("/",(req,res)=>{
//     res.send("hi i am root!!");
// });

app.use(session(sessionOptions));
app.use(flash());

//24.2 passport 
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//mdwr to access flash
app.use((req,res,next)=>{
    res.locals.success= req.flash("success");
    res.locals.error= req.flash("error");
    res.locals.currUser= req.user; //to check login for curruser
    //console.log(res.locals.success);
    next();
});

//24.3. create demo user for passport
/*
app.get("/demouser", async(req,res)=>{
    let fakeUser= new User({
        email: "gau@gmail.com",
        username: "jscoe-student",
    });

    let registeredUser= await User.register(fakeUser,"mypassword");
    res.send(registeredUser);
});
*/

//6.2 get schema
 /*
app.get("/testListing",async (req,res)=>{
   let sampleListing = new Listing({
    title:"My new Villa",
    description: "A Beach Side Villa",
    price:2000000,
    location:"Calangute,Goa",
    country:"India",
   });

   await sampleListing.save()
   console.log("sample was saved.");
   res.send("Successful testing");
});  */

//to use listing router
app.use("/listings", listingsRouter);
//to use review router
app.use("/listings/:id/reviews", reviewRouter);

app.get("/", (req, res) => {
    res.redirect("/listings");
});
//to use user router
app.use("/", userRouter);

// app.post("/listings/:id", (req, res) => {
//     console.log("POST request received ✅");
//     console.log(req.body);
//     res.send("POST working");
// });


//error handling mdwr
/*
app.use((err,req,res,next)=>{
    res.send("Invalid syntax for defining price!!");
}); */

// //random route
// app.all("/*path",(req,res,next)=>{
//     next(new ExpressError(404,"Page Not Found"));
// });

// //ExpressError
// app.use((err,req,res,next)=>{
//     let{status=500,message="Something is wrong!!"}=err;
//     res.status(status).render("error.ejs",{message});
//     //res.status(status).send(message);
// });

//2. define server
app.listen(8080,()=>{
    console.log("server is listening to port: 8080");
});