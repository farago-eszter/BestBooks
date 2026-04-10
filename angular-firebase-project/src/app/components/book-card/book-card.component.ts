import { Component, Input } from "@angular/core";
import { Router } from "@angular/router";
import { Book } from "../../../api";

@Component({
  selector: "app-book-card",
  templateUrl: "./book-card.component.html",
  styleUrl: "./book-card.component.scss",
})
export class BookCardComponent {
  @Input() book!: Book;

  constructor(private router: Router) {}

  navigateBookDetails(bookid: string): void {
    this.router.navigate(["books/" + bookid]);
  }
}
