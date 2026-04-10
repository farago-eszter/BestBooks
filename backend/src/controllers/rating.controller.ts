import { bookSchema } from "./../models/bookmodel";
import express, { NextFunction, Request, Response } from "express";
import { Rating } from "../models/ratingmodel.js";
import createError from "http-errors";

export async function getRatings(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const userId = req.query.userId;
  const bookId = req.query.bookId;

  if (!userId && !bookId) {
    return next(createError(400, "Either userId or bookId must be provided"));
  }
  if (userId && bookId) {
    return next(createError(400, "Can't filter by both userId and bookId"));
  }

  let response;
  if (userId) {
    const ratings = await Rating.find({ user: userId }).populate<{
      book: { authors: string[]; title: string; imageLink: string; _id: any };
    }>("book");
    response = ratings.map((rating) => ({
      id: rating._id.toString(),
      stars: rating.stars,
      remarkInText: rating.remarkInText,
      authors: rating.book.authors,
      title: rating.book.title,
      imageLink: rating.book.imageLink,
      bookId: rating.book._id.toString(),
    }));
  }
  if (bookId) {
    const ratings = await Rating.find({ book: bookId }).populate<{
      user: { avatar: string; userName: string; _id: any };
    }>("user");
    response = ratings.map((rating) => ({
      id: rating._id.toString(),
      stars: rating.stars,
      remarkInText: rating.remarkInText,
      avatar: rating.user.avatar,
      userName: rating.user.userName,
      userId: rating.user._id.toString(),
    }));
  }
  res.json(response);
}

export async function createRating(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const rating = req.body;

  const existingRating = await Rating.find({
    book: rating.book,
    user: rating.user,
  });

  if (existingRating.length > 0) {
    return next(
      createError(400, "Rating already exists for this book and user"),
    );
  }

  const createdRating = await (
    await Rating.create(rating)
  ).populate<{ user: { avatar: string; userName: string } }>("user");

  const responseData = {
    id: createdRating._id.toString(),
    stars: createdRating.stars,
    remarkInText: createdRating.remarkInText,
    avatar: createdRating.user.avatar,
    userName: createdRating.user.userName,
  };

  res.status(201).json(responseData);
}

export async function updateRating(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const ratingId = req.params.ratingId;
  const rating = req.body;

  const updatedRating = await Rating.findByIdAndUpdate(ratingId, rating);

  res.json();
}
