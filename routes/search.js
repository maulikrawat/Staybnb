const express = require("express");
const router = express.Router();
const listings = require("../models/listing");

router.post("/", async (req, res) => {
    const nameQuery = req.body.search;
    const results = await listings.find({
        $or: [
            { location: new RegExp(nameQuery, "i") },
            { title: new RegExp(nameQuery, "i") },
            { country: new RegExp(nameQuery, "i") },
        ]
    });
    res.render("../views/listings/search.ejs", { results });
});

module.exports = router;
