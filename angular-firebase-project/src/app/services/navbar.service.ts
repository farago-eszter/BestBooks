import { Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class NavbarService {
  public loggedInStatus: BehaviorSubject<boolean | null> = new BehaviorSubject<
    boolean | null
  >(null);

  public avatarPic: BehaviorSubject<string | null> = new BehaviorSubject<
    string | null
  >(null);

  public userId: BehaviorSubject<string | null> = new BehaviorSubject<
    string | null
  >(null);

  public get loggedInStatus$(): Observable<boolean | null> {
    return this.loggedInStatus.asObservable();
  }

  public get avatarPic$(): Observable<string | null> {
    return this.avatarPic.asObservable();
  }
  public get userIdValue(): string | null {
    return this.userId.value;
  }

  constructor() {}
}
