const express = require("express");
const multer = require("multer");
const cloudinary = require("../lib/cloudinary");
const router = express.Router();

const protectRoute = require("../middleware/auth.middleware");
const Book = require("../models/Book");

router.post("/", protectRoute, async (req, res) => {
  try {
    const { title, caption, image, rating } = req.body;

    if (!title || !caption || !image || !rating) {
      return res.status(400).json({
        message: "All Fields Are Required",
      });
    }

    const uploadResponse = await cloudinary.uploader.upload(image);

    const imageUrl = uploadResponse.secure_url;

    const newBook = new Book({
      title,
      caption,
      image: imageUrl,
      rating,
      user: req.user._id,
    });

    await newBook.save();

    res.status(201).json(newBook);

  } catch (error) {
    console.log("BOOK ERROR:", error);

    return res.status(500).json({
      message: error.message || "Server Error",
    });
  }
});

router.get("/", protectRoute, async (req,res) => {
  try{

    const books = await Book.find();

    res.json({ books });

  }catch(error){
    console.log(error);
  }

});

router.get("/user", protectRoute, async (req, res) => {
  try {

    const books = await Book.find({
      user: req.user._id,
    })
      .populate("user", "username profileImage")
      .sort({ createdAt: -1 });

    res.json({
      books,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});


router.delete("/:id", protectRoute, async(req,res)=>{
    try {

        const book = await Book.findById(req.params.id);

        if(!book) return res.status(404).send({ message: "Book Not Found" });

        if(book.user.toString() !==  req.user._id.toString()){
            return res.status(400).send({ message: "Unauthorized User" });
        }

        if(book.image && book.image.includes("cloudinary")){
            try {

                const publicId = book.image.split("/").pop().split(".")[0];
                await cloudinary.uploader.destroy(publicId);
                
            } catch (error) {

                console.log(error);
                
            }
        }

        await book.deleteOne();
    } catch (error) {
        console.log(error);
    }

});

module.exports = router;