import { RatingEditService } from "./../../services/rating-edit.service";
import { Component, Inject, OnDestroy, OnInit } from "@angular/core";
import { Subscription } from "rxjs";
import { Router } from "@angular/router";
import {
  GetRatings200Response,
  RatingService,
  RatingWithBook,
  UserService,
} from "../../../api";

@Component({
  selector: "app-my-rewievs",
  templateUrl: "./my-reviews.component.html",
  styleUrl: "./my-reviews.component.scss",
})
export class MyRewievsComponent implements OnInit, OnDestroy {
  myReviews?: RatingWithBook[];
  subscriptions: Subscription[] = [];
  constructor(
    private ratingService: RatingService,
    private router: Router,
    private ratingEditService: RatingEditService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.userService.getUser().subscribe({
        next: (user) => {
          this.subscriptions.push(
            this.ratingService.getRatings(user.id).subscribe({
              next: (ratingsWithBooks: GetRatings200Response) => {
                this.myReviews = ratingsWithBooks as RatingWithBook[];
              },
            }),
          );
        },
      }),
    );
  }
  editReview(bookId: string): void {
    this.ratingEditService.setShowForm(true);
    this.router.navigate(["books/" + bookId]);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
