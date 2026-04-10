import { Component, OnDestroy, OnInit } from "@angular/core";
import { Book, BookService, UserService } from "../../../api";
import { Subscription } from "rxjs";

@Component({
  selector: "app-discover-main",
  templateUrl: "./discover-main.component.html",
  styleUrl: "./discover-main.component.scss",
})
export class DiscoverMainComponent implements OnInit, OnDestroy {
  searchOrGenreButtonClicked = false;
  exactMatchBook?: Book;
  selectedGenre: string = "";
  relatedBooks: Book[] = [];
  newReleases: Book[] = [];
  mostPopular: Book[] = [];
  bestForYou: Book[] = [];
  subscriptions: Subscription[] = [];

  constructor(
    private bookService: BookService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.bookService
        .getBooks(undefined, undefined, "publishedDate", "desc")
        .subscribe({
          next: (books: Book[]) => (this.newReleases = books),
        }),
    );
    this.subscriptions.push(
      this.bookService.getBooks().subscribe({
        next: (books: Book[]) => (this.mostPopular = books),
      }),
    );
    this.subscriptions.push(
      this.userService.getUser().subscribe({
        next: (user) => {
          this.subscriptions.push(
            this.bookService
              .getBooks(
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                user.favouriteGenres,
              )
              .subscribe({
                next: (books) => (this.bestForYou = books),
              }),
          );
        },
      }),
    );
  }

  resetView() {
    this.searchOrGenreButtonClicked = false;
    this.exactMatchBook = undefined;
    this.relatedBooks = [];
    this.selectedGenre = "";
  }

  searchClicked(param: string) {
    this.selectedGenre = "";
    if (!param || param.trim() === "") {
      // Ha a kereső üres, állítsuk vissza a korábbi nézetet
      this.resetView();

      return;
    }

    this.subscriptions.push(
      this.bookService.getBooks(param).subscribe({
        next: (result: Book[]) => {
          if (result.length > 0) {
            this.exactMatchBook = result[0];

            this.subscriptions.push(
              this.bookService
                .getBooks(
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  this.exactMatchBook.categories,
                )
                .subscribe({
                  next: (genreResult: Book[]) => {
                    this.relatedBooks = genreResult.filter(
                      (i: any) => i.id !== this.exactMatchBook?.id,
                    );
                  },
                }),
            );
          } else {
            this.subscriptions.push(
              this.bookService.getBooks(undefined, param).subscribe({
                next: (result: Book[]) => {
                  if (result.length > 0) {
                    this.exactMatchBook = result[0];

                    this.subscriptions.push(
                      this.bookService
                        .getBooks(
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          undefined,
                          this.exactMatchBook.categories,
                        )
                        .subscribe({
                          next: (genreResult: Book[]) => {
                            this.relatedBooks = genreResult.filter(
                              (i: any) => i.id !== this.exactMatchBook?.id,
                            );
                          },
                        }),
                    );
                  } else {
                    this.exactMatchBook = undefined;
                    this.relatedBooks = [];
                  }
                },
              }),
            );
          }
          this.searchOrGenreButtonClicked = true;
        },
      }),
    );
  }

  genreClicked(genre: string) {
    this.selectedGenre = genre;
    this.bookService
      .getBooks(undefined, undefined, undefined, undefined, undefined, [genre])
      .subscribe({
        next: (result: Book[]) => {
          this.exactMatchBook = undefined;
          this.relatedBooks = result;
          this.searchOrGenreButtonClicked = true;
        },
      });
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe);
  }
}
