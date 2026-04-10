import { Component, Input, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { forkJoin, Subscription } from "rxjs";
import {
  Book,
  BookService,
  BookShelfResponse,
  CurrentlyReadingShelfInner,
  User,
  UserService,
} from "../../../api";

@Component({
  selector: "app-bookshelf",
  templateUrl: "./bookshelf.component.html",
  styleUrl: "./bookshelf.component.scss",
})
export class BookshelfComponent implements OnInit, OnDestroy {
  currentPage: string = "";
  books: (Book & { currentPage?: number })[] = [];
  subscriptions: Subscription[] = [];
  page: number = 1;
  maxPages: number = 1;
  pageSize: number = 12;
  shelfName?: "currentlyReading" | "wishlist" | "readBooks";
  modalBook?: Book & { currentPage?: number };
  updatedBook?: Book;
  loaded: boolean = false;

  constructor(
    private bookService: BookService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.activatedRoute.params.subscribe((params) => {
        this.books = [];
        this.shelfName = params["shelfName"] as
          | "currentlyReading"
          | "wishlist"
          | "readBooks";
        if (this.shelfName === "currentlyReading") {
          this.subscriptions.push(
            this.userService.getUser().subscribe({
              next: (user: User) => {
                const userId = user.id;
                console.log(userId);
                this.subscriptions.push(
                  this.userService.getShelf(userId, this.shelfName!).subscribe({
                    next: (bookList: BookShelfResponse) => {
                      const shelf: CurrentlyReadingShelfInner[] =
                        bookList as CurrentlyReadingShelfInner[];
                      if (bookList.length === 0) {
                        this.loaded = true;
                      }
                      this.subscriptions.push(
                        forkJoin(
                          shelf.map((book: CurrentlyReadingShelfInner) =>
                            this.bookService.getBookById(book.bookId),
                          ),
                        ).subscribe({
                          next: (books: Book[]) => {
                            books = books.map((book) => {
                              return {
                                ...book,
                                currentPage: shelf.find(
                                  (x) => x.bookId === book.id,
                                )?.currentPage,
                              };
                            });
                            this.books = books;
                            this.loaded = true;
                            this.maxPages = Math.ceil(
                              books.length / this.pageSize,
                            );
                          },
                        }),
                      );
                    },
                  }),
                );
              },
            }),
          );
        } else {
          this.subscriptions.push(
            this.userService.getUser().subscribe({
              next: (user: User) => {
                const userId = user.id;
                this.subscriptions.push(
                  this.userService.getShelf(userId, this.shelfName!).subscribe({
                    next: (bookList) => {
                      if (bookList.length === 0) {
                        this.loaded = true;
                      }
                      this.subscriptions.push(
                        forkJoin(
                          bookList.map((book) =>
                            this.bookService.getBookById(book as string),
                          ),
                        ).subscribe({
                          next: (books: Book[]) => {
                            this.books = books;
                            this.loaded = true;
                            this.maxPages = Math.ceil(
                              books.length / this.pageSize,
                            );
                          },
                        }),
                      );
                    },
                  }),
                );
              },
            }),
          );
        }
      }),
    );
  }

  setPage(page: number): void {
    this.page = page;
  }
  navigateOrSetModal(book: Book): void {
    if (this.shelfName !== "currentlyReading") {
      this.router.navigate(["books/" + book.id]);
    } else {
      this.modalBook = book;
    }
  }

  navigate(book: Book) {
    this.router.navigate(["books/" + book.id]);
  }

  setCurrentPage(page: string, bookId: string) {
    this.subscriptions.push(
      this.userService.getUser().subscribe({
        next: (user) => {
          const userId = user.id;
          this.subscriptions.push(
            this.userService.getShelf(userId, "currentlyReading").subscribe({
              next: (bookList) => {
                let shelf = bookList as CurrentlyReadingShelfInner[];
                shelf = shelf.map((book) =>
                  book.bookId === bookId
                    ? { ...book, currentPage: Number(page) }
                    : book,
                );
                this.subscriptions.push(
                  this.userService
                    .updateShelves(userId, { currentlyReading: shelf })
                    .subscribe({
                      next: () => console.log("update completed"),
                    }),
                );
              },
            }),
          );
        },
      }),
    );
    this.subscriptions.push(
      this.bookService.getBookById(bookId).subscribe({
        next: (book) => {
          this.modalBook = { ...book, currentPage: Number(page) };
          const index = this.books.findIndex(
            (book) => book.id === this.modalBook!.id,
          );

          if (index !== -1) {
            this.books[index] = this.modalBook;
          }
        },
      }),
    );
    this.currentPage = "";
  }

  navigateDiscover(): void {
    this.router.navigate(["discover"]);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
