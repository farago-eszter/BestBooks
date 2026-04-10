import { Router } from "@angular/router";
import { UserService } from "../api";
import { NavbarService } from "./services/navbar.service";
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.scss",
})
export class AppComponent {
  title = "angular-firebase-project";
  constructor(
    private navbarService: NavbarService,
    private userService: UserService,
    private router: Router,
  ) {
    if (localStorage.getItem("token")) {
      this.navbarService.loggedInStatus.next(true);
      this.userService.getUser().subscribe({
        next: (user) => {
          this.navbarService.avatarPic.next(user.avatar);
          this.navbarService.userId.next(user.id);
        },
        error: (err) => {
          localStorage.clear();
          this.router.navigate(["registration-login"]);
          this.navbarService.loggedInStatus.next(false);
          this.navbarService.avatarPic.next(null);
          this.navbarService.userId.next(null);
        },
      });
    }
  }
}
