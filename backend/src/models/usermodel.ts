import mongoose from "mongoose";

const CurrentlyReadingSchema = new mongoose.Schema(
  {
    bookId: { type: String, required: true },
    currentPage: { type: Number, required: true },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true },
    email: { type: String, required: true },
    userName: { type: String, required: true },
    favouriteGenres: [{ type: String, required: true }],
    avatar: { type: String, required: true },
    wishlist: [{ type: String, required: true }],
    readBooks: [{ type: String, required: true }],
    currentlyReading: { type: [CurrentlyReadingSchema], required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", UserSchema);
