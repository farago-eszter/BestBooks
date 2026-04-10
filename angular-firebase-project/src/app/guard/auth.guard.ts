import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { filter, map, take } from "rxjs";
import { NavbarService } from "../services/navbar.service";

export const authGuard: CanActivateFn = (route, state) => {
  const navbarService = inject(NavbarService);
  const router = inject(Router);
  // Az AuthService.loggedInStatus$-t figyeljük, amíg nem null
  return navbarService.loggedInStatus$.pipe(
    filter((status) => status !== null),
    take(1),
    map((isLoggedIn) => {
      if (!isLoggedIn) {
        router.navigate(["registration-login"]);
        return false;
      }
      return true;
    }),
  );
};
