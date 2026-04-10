import mongoose from "mongoose";
import { bookSchema } from "./bookmodel";

const RatingSchema = new mongoose.Schema(
  {
    stars: { type: Number, required: true },
    remarkInText: { type: String, required: true },
    book: {
      type: mongoose.Schema.ObjectId,
      required: true,
      ref: "Book",
    },
    user: { type: mongoose.Schema.ObjectId, required: true, ref: "User" },
  },
  {
    timestamps: true,
    toJSON: {
      getters: true,
      virtuals: false,
    },
  },
);

export const Rating = mongoose.model("Rating", RatingSchema);
