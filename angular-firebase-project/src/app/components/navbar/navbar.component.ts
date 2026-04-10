import { NavbarService } from "./../../services/navbar.service";
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { User, UserService } from "../../../api";

@Component({
  selector: "app-navbar",
  templateUrl: "./navbar.component.html",
  styleUrl: "./navbar.component.scss",
})
export class NavbarComponent implements OnInit {
  public loggedInStatus$ = this.navbarService.loggedInStatus$;
  public loggedIn!: boolean | null;
  constructor(
    public router: Router,
    private navbarService: NavbarService,
  ) {}

  ngOnInit(): void {
    this.loggedInStatus$.subscribe((status) => {
      this.loggedIn = status;
    });
  }

  get avatarPath(): string {
    let avatarPic = "regular_user";
    this.navbarService.avatarPic$.subscribe({
      next: (avatar: string | null) => {
        avatarPic = `assets/${avatar}.png`;
      },
    });
    if (avatarPic === "assets/null.png") {
      return "assets/regular_user.png";
    } else {
      return avatarPic;
    }
  }

  async logout() {
    localStorage.clear();
    this.router.navigate(["registration-login"]);
    this.navbarService.loggedInStatus.next(false);
    this.navbarService.avatarPic.next(null);
    this.navbarService.userId.next(null);
  }
}
