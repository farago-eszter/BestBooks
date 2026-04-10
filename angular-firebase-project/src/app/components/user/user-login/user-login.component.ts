import { UserService } from "./../../../../api/api/user.service";
import { Component, OnDestroy, OnInit } from "@angular/core";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { Router } from "@angular/router";
import { Subscription, switchMap } from "rxjs";
import { NavbarService } from "../../../services/navbar.service";

@Component({
  selector: "app-user-login",
  templateUrl: "./user-login.component.html",
  styleUrl: "./user-login.component.scss",
})
export class UserLoginComponent implements OnInit, OnDestroy {
  public loginForm: FormGroup = new FormGroup({
    email: new FormControl("", Validators.required),
    password: new FormControl("", Validators.required),
  });
  subscriptions: Subscription[] = [];

  constructor(
    private userService: UserService,
    private router: Router,
    private navbarService: NavbarService,
  ) {}

  ngOnInit(): void {}

  get email(): AbstractControl | null {
    return this.loginForm.get("email");
  }

  get password(): AbstractControl | null {
    return this.loginForm.get("password");
  }

  public login() {
    this.subscriptions.push(
      this.userService
        .login(this.loginForm.value)
        .pipe(
          switchMap((response) => {
            localStorage.setItem("token", response.token);
            return this.userService.getUser();
          }),
        )
        .subscribe({
          next: (user) => {
            this.navbarService.avatarPic.next(user.avatar);
            this.navbarService.userId.next(user.id);
            this.navbarService.loggedInStatus.next(true);
            this.router.navigate([""]);
          },
        }),
    );

    this.loginForm.reset();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
