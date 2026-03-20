const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const Booking = require("../models/booking.js");
let { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const usercontroller = require("../controller/user.js");

router.route("/signup")
    .get(usercontroller.rendersignUpForm)
    .post(wrapAsync(usercontroller.signUpUser))

router.route("/login")
    .get(usercontroller.renderloginForm)
    .post(
        saveRedirectUrl,
        passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),
        usercontroller.login
    )

router.get("/logout", usercontroller.logout);

router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/login" }),
    (req, res) => {
        req.flash("success", "Welcome to VillaVista via Google!");
        res.redirect("/listings");
    }
);

router.get("/profile", isLoggedIn, async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate("listing");
    res.render("user/profile.ejs", { bookings });
});

router.post("/bookings/:listingId", isLoggedIn, async (req, res) => {
    const { checkIn, checkOut } = req.body;
    const booking = new Booking({
        listing: req.params.listingId,
        user: req.user._id,
        checkIn,
        checkOut,
    });
    await booking.save();
    req.flash("success", "Booking confirmed!");
    res.redirect("/profile");
});

router.delete("/bookings/:id", isLoggedIn, async (req, res) => {
    await Booking.findByIdAndDelete(req.params.id);
    req.flash("success", "Booking cancelled.");
    res.redirect("/profile");
});

module.exports = router;
