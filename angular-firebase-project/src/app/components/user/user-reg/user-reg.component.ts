import { Component, OnDestroy, OnInit } from "@angular/core";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { Subscription } from "rxjs";
import { Router } from "@angular/router";
import { UserService } from "../../../../api";
import { NavbarService } from "../../../services/navbar.service";

@Component({
  selector: "app-user-reg",
  templateUrl: "./user-reg.component.html",
  styleUrl: "./user-reg.component.scss",
})
export class UserRegComponent implements OnInit, OnDestroy {
  regForm!: FormGroup;
  passwordsMatching = false;
  isConfirmPasswordDirty = false;
  confirmPasswordClass = "form-control";
  options = [
    "Mystery",
    "Fiction",
    "Fantasy",
    "Romance",
    "Historical",
    "Biography",
    "Religion",
    "Self-help",
    "Science",
    "Business",
    "Cooking",
    "Health",
  ];
  selectedOptions: string[] = [];
  subscriptions: Subscription[] = [];

  constructor(
    private userService: UserService,
    private router: Router,
    private navbarService: NavbarService,
  ) {}

  ngOnInit(): void {
    this.regForm = new FormGroup({
      userName: new FormControl("", [Validators.required]),
      email: new FormControl("", [Validators.required, Validators.email]),
      password: new FormControl("", [
        Validators.required,
        Validators.minLength(7),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),
      ]),
      confirmPassword: new FormControl("", [
        Validators.required,
        Validators.minLength(7),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),
      ]),
      favouriteGenres: new FormControl(""),
      grid: new FormControl(false, Validators.requiredTrue),
    });
  }

  checkPasswords() {
    this.isConfirmPasswordDirty = true;
    const pass = this.password?.value ?? "";
    const conf = this.confirmPassword?.value ?? "";
    this.passwordsMatching = pass === conf;
    this.confirmPasswordClass = this.passwordsMatching
      ? "form-control is-valid"
      : "form-control is-invalid";
  }

  get userName(): AbstractControl | null {
    return this.regForm.get("userName");
  }
  get email(): AbstractControl | null {
    return this.regForm.get("email");
  }

  get password(): AbstractControl | null {
    return this.regForm.get("password");
  }

  get confirmPassword(): AbstractControl | null {
    return this.regForm.get("confirmPassword");
  }

  createUser() {
    if (this.regForm.valid) {
      const user = this.regForm.value;
      delete user.grid;
      delete user.confirmPassword;
      this.subscriptions.push(
        this.userService.register(user).subscribe({
          next: (response) => {
            localStorage.setItem("token", response.token);
            this.subscriptions.push(
              this.userService.getUser().subscribe({
                next: (user) => {
                  this.navbarService.avatarPic.next(user.avatar);
                  this.navbarService.userId.next(user.id);
                  this.navbarService.loggedInStatus.next(true);
                },
              }),
            );
          },
          complete: () => this.router.navigate([""]),
        }),
      );

      this.regForm.reset();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe);
  }
}
