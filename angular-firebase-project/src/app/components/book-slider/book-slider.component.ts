import { Component, Input } from "@angular/core";
import { Router } from "@angular/router";
import { Book } from "../../../api";

@Component({
  selector: "app-book-slider",
  templateUrl: "./book-slider.component.html",
  styleUrl: "./book-slider.component.scss",
})
export class BookSliderComponent {
  @Input() books: Book[] = [];

  constructor(private router: Router) {}

  scrollBooks(direction: number) {
    const container = document.getElementById("bookList");
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth",
      });
    }
  }

  navigateBookDetails(bookid: string): void {
    this.router.navigate(["books/" + bookid]);
  }
}
