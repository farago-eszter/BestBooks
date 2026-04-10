import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { firstValueFrom, map, Subscription, tap } from "rxjs";
import { RatingEditService } from "../../services/rating-edit.service";
import { NavbarService } from "../../services/navbar.service";
import {
  Book,
  BookService,
  GetRatings200Response,
  Rating,
  RatingService,
  RatingToCreate,
  RatingToUpdate,
  RatingWithUser,
  User,
  UserService,
} from "../../../api";

@Component({
  selector: "app-book-details",
  templateUrl: "./book-details.component.html",
  styleUrl: "./book-details.component.scss",
})
export class BookDetailsComponent implements OnInit, OnDestroy {
  book?: Book;
  user?: User;
  bookId?: string | null;
  isModalShown: boolean = false;
  ratings: RatingWithUser[] = [];
  averageBookRating: number = 0;
  bookStatus: string = "";
  subscriptions: Subscription[] = [];
  rating = 0;
  hoverRating = 0;
  stars = [1, 2, 3, 4, 5];
  editReviewShown: boolean = false;
  remarkInText: string = "";
  isEditing: boolean = false;
  ratingId?: string;

  constructor(
    private activatedRoute: ActivatedRoute,
    private navbarService: NavbarService,
    private ratingEditService: RatingEditService,
    private bookService: BookService,
    private ratingService: RatingService,
    private userService: UserService,
    private router: Router,
  ) {}

  async ngOnInit(): Promise<void> {
    this.bookId = this.activatedRoute.snapshot.paramMap.get("id");

    this.subscriptions.push(
      this.ratingEditService.showForm$.subscribe({
        next: (value) => (this.editReviewShown = value),
      }),
    );

    if (this.bookId) {
      this.subscriptions.push(
        this.bookService.getBookById(this.bookId).subscribe({
          next: (book: Book) => (this.book = book),
          error: (error) => console.log(error),
        }),
      );

      this.loadRatings();

      this.subscriptions.push(
        this.userService.getUser().subscribe({
          next: (user) => {
            this.user = user;
            if (
              user.currentlyReading.some((book) => book.bookId === this.bookId)
            ) {
              this.bookStatus = "Currently Reading";
            }
            if (user.wishlist.includes(this.bookId!)) {
              this.bookStatus = "Wishlist";
            }
            if (user.readBooks.includes(this.bookId!)) {
              this.bookStatus = "Read";
            }
          },
        }),
      );
    }
  }

  loadRatings() {
    this.subscriptions.push(
      this.ratingService.getRatings(undefined, this.bookId!).subscribe({
        next: (ratings: GetRatings200Response) => {
          this.ratings = ratings as RatingWithUser[];
          let ratingSum = 0;

          this.ratings.map((rating) => {
            ratingSum += rating.stars;
            if (
              this.editReviewShown &&
              rating.userId === this.navbarService.userIdValue
            ) {
              this.remarkInText = rating.remarkInText;
              this.rating = rating.stars;
              this.isEditing = true;
              this.ratingId = rating.id;
            }
          });

          this.averageBookRating =
            ratings.length > 0 ? ratingSum / ratings.length : 0;
        },
      }),
    );
  }

  showModal() {
    this.isModalShown = !this.isModalShown;
  }

  setStatus(status: string): void {
    const oldStatus = this.bookStatus;
    this.bookStatus = status;
    if (oldStatus === "Currently Reading") {
      this.user!.currentlyReading = this.user!.currentlyReading.filter(
        (book) => book.bookId != this.bookId,
      );
    }
    if (oldStatus === "Wishlist") {
      this.user!.wishlist = this.user!.wishlist.filter(
        (bookId) => bookId != this.bookId,
      );
    }
    if (oldStatus === "Read") {
      this.user!.readBooks = this.user!.readBooks.filter(
        (bookId) => bookId != this.bookId,
      );
    }

    if (this.bookStatus === "Currently Reading") {
      this.user?.currentlyReading.push({
        bookId: this.bookId!,
        currentPage: 0,
      });
    }
    if (this.bookStatus === "Wishlist") {
      this.user?.wishlist.push(this.bookId!);
    }
    if (this.bookStatus === "Read") {
      this.user?.readBooks.push(this.bookId!);
    }
    if (this.user) {
      this.userService
        .updateShelves(this.user!.id, {
          wishlist: this.user?.wishlist,
          readBooks: this.user?.readBooks,
          currentlyReading: this.user?.currentlyReading,
        })
        .subscribe({});
    } else {
      this.router.navigate(["registration-login"]);
    }

    if (status === "Read") {
      this.ratingEditService.setShowForm(true);
    }
  }

  rate(value: number) {
    if (this.rating === value) {
      this.rating = 0;
    } else {
      this.rating = value;
    }
  }

  hover(value: number) {
    this.hoverRating = value;
  }

  saveRating() {
    if (this.isEditing === false) {
      const newRating: RatingToCreate = {
        book: this.bookId!,
        remarkInText: this.remarkInText,
        user: this.user!.id,
        stars: this.rating,
      };

      this.subscriptions.push(
        this.ratingService.createRating(newRating).subscribe({
          next: () => this.loadRatings(),
        }),
      );

      this.ratingEditService.setShowForm(false);
    }

    if (this.isEditing === true) {
      const updatedRating: RatingToUpdate = {
        remarkInText: this.remarkInText,
        stars: this.rating,
      };

      this.subscriptions.push(
        this.ratingService
          .updateRating(this.ratingId!, updatedRating)
          .subscribe({
            next: () => this.loadRatings(),
          }),
      );
    }

    this.ratingEditService.setShowForm(false);
    this.isEditing = false;
  }

  ngOnDestroy(): void {
    this.ratingEditService.setShowForm(false);
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
