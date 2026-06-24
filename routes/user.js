const express= require("express");
const router= express.Router();
const User= require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport= require("passport");
const { saveRedirectUrl } = require("../middleware.js");

//controller 
const userController= require("../controllers/users.js");

//x. combining req of same path(using router.route)
//for /signup
router.route("/signup")
.get(userController.renderSignupForm )
.post(wrapAsync(userController.signup));

//for /login
router.route("/login")
.get(userController.renderLoginForm)
.post(saveRedirectUrl,
    passport.authenticate("local",{
     failureRedirect:"/login",failureFlash: true,
 }),
    userController.login
);

//to logout user(GET)
router.get("/logout",userController.logout);

module.exports= router;