import express, { NextFunction, Request, response, Response } from "express";
import { User } from "../models/usermodel.js";
import createError from "http-errors";
import { appFireAdmin, auth } from "../index.js";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { getAuth as getAdminAuth } from "firebase-admin/auth";

export async function getUser(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];
  const uid = (await getAdminAuth(appFireAdmin).verifyIdToken(token!)).uid;

  const user = await User.find({ uid: uid });
  if (user.length === 0) {
    return next(createError(404, "User not found"));
  }
  const responseData = {
    id: user[0]._id.toString(),
    uid: user[0].uid,
    userName: user[0].userName,
    avatar: user[0].avatar,
    email: user[0].email,
    favouriteGenres: user[0].favouriteGenres,
    wishlist: user[0].wishlist,
    readBooks: user[0].readBooks,
    currentlyReading: user[0].currentlyReading,
  };

  res.json(responseData);
}

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

  const user = (await signInWithEmailAndPassword(auth, email, password)).user;

  const responseData = { token: await user.getIdToken() };
  res.json(responseData);
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { userName, password, favouriteGenres, email } = req.body;
  console.log(req.body);
  let user;
  try {
    user = (await createUserWithEmailAndPassword(auth, email, password)).user;
  } catch (error: any) {
    if (error?.code === "auth/email-already-in-use") {
      return next(createError(400, "Email already in use"));
    } else {
      return next(createError(500, "Something went wrong"));
    }
  }

  const newuser = await User.create({
    uid: user.uid,
    avatar: "regular_user",
    ...req.body,
  });
  console.log(newuser);
  const responseData = { token: await user.getIdToken() };
  res.json(responseData);
}

export async function getShelf(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const userId = req.params.userId;
  const shelfName = req.query.shelfName as
    | "readBooks"
    | "wishlist"
    | "currentlyReading";

  const user = await User.findById(userId);

  if (!user) {
    return next(createError(400, "No user found with this id"));
  }
  const responseData = user[shelfName];

  res.json(responseData);
}

export async function updateShelves(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const userId = req.params.userId;
  const shelves = req.body;

  await User.findByIdAndUpdate(userId, shelves);

  res.json(shelves);
}

export async function updateAvatar(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const userId = req.params.userId;
  const avatar = req.body;

  const updatedUser = await User.findByIdAndUpdate(userId, avatar, {
    new: true,
  });

  res.json(updatedUser);
}
