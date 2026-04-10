import { Subscription } from "rxjs";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { AvatarEnum, UserModel } from "../../models/user.model";
import { BookModel } from "../../models/book.model";
import { Book, BookService, User, UserService } from "../../../api";
import { NavbarService } from "../../services/navbar.service";

@Component({
  selector: "app-profile",
  templateUrl: "./profile.component.html",
  styleUrl: "./profile.component.scss",
})
export class ProfileComponent implements OnInit, OnDestroy {
  public currentUser?: User;
  avatarOptions: AvatarEnum[] = [
    AvatarEnum.black_boy,
    AvatarEnum.black_girl,
    AvatarEnum.blonde_boy,
    AvatarEnum.blonde_girl,
    AvatarEnum.brown_boy,
    AvatarEnum.brown_girl,
  ];
  bestForYou: Book[] = [];
  subscriptions: Subscription[] = [];
  readBooks?: string[];

  constructor(
    private router: Router,
    private userService: UserService,
    private bookService: BookService,
    private navbarService: NavbarService,
  ) {}

  ngOnInit(): void {
    this.router.navigate(["/profile/profile-info"]);
    this.subscriptions.push(
      this.userService.getUser().subscribe((user) => {
        this.currentUser = user;
        this.subscriptions.push(
          this.userService
            .getShelf(this.currentUser.id, "readBooks")
            .subscribe({
              next: (books) => (this.readBooks = books as string[]),
            }),
        );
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

  setAvatar(avatar: AvatarEnum) {
    this.userService
      .updateAvatar(this.currentUser!.id, { avatar: avatar })
      .subscribe({
        next: () => (this.currentUser!.avatar = avatar),
      });
    this.navbarService.avatarPic.next(avatar);
  }
  get avatarPath(): string {
    let avatarPic = "regular_user";
    this.navbarService.avatarPic$.subscribe({
      next: (avatar: string | null) => {
        avatarPic = `assets/${avatar}.png`;
      },
    });
    return avatarPic;
  }

  navigateTo(route: string, shelfName?: string): void {
    if (route === "bookshelf") {
      this.router.navigate([`/profile/bookshelf/${shelfName}`]);
    }
    if (route === "profile-info") {
      this.router.navigate(["/profile/profile-info"]);
    }
    if (route === "reviews") {
      this.router.navigate(["/profile/reviews"]);
    }
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe);
  }
}
