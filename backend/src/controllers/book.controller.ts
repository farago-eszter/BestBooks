import express, { NextFunction, Request, Response } from "express";
import Book from "../models/bookmodel.js";
import { Book as swaggerBook } from "../swagger-models/book.js";

export async function getBooks(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { title, author, order, page, genres } = req.query;
  const sort = req.query.sort as "publishedDate" | "price";

  const query = {};
  if (title) {
    Object.assign(query, { title: { $regex: title, $options: "i" } });
  }
  if (author) {
    Object.assign(query, { authors: { $regex: author, $options: "i" } });
  }

  if (genres) {
    Object.assign(query, { categories: { $in: genres } });
  }

  const books = await Book.find(
    query,
    {},
    { limit: 20, skip: (Number(page) - 1) * 20 },
  );
  if ((sort && order) || sort) {
    books.sort((a, b) => {
      if (sort === "publishedDate") {
        const aDate = new Date(a.publishedDate);
        const bDate = new Date(b.publishedDate);
        if (order === "desc") {
          return aDate > bDate ? -1 : 1;
        } else {
          return aDate > bDate ? 1 : -1;
        }
      }
      if (sort === "price") {
        if (order === "desc") {
          return b.price - a.price;
        } else {
          return a.price - b.price;
        }
      }
      return 0;
    });
  }

  const responseData = books.map((book) => mapBook(book));

  res.send(responseData);
}

export async function getBookById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const bookId = req.params.bookId;
  const book = await Book.findById(bookId);
  const responseData = mapBook(book);
  res.json(responseData);
}

function mapBook(book: any): swaggerBook {
  return {
    id: book._id.toString(),
    title: book.title,
    authors: book.authors,
    publishedDate: book.publishedDate,
    categories: book.categories,
    publisher: book.publisher,
    ISBN: book.ISBN,
    description: book.description,
    pageCount: book.pageCount,
    price: book.price,
    language: book.language,
    currency: book.currency,
    imageLink: book.imageLink,
  };
}
