import { Component, OnDestroy, OnInit } from "@angular/core";
import { Book, BookService } from "../../../api";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  styleUrl: "./home.component.scss",
})
export class HomeComponent implements OnInit, OnDestroy {
  mostPopular?: Book[];
  constructor(private bookService: BookService) {}
  ngOnInit(): void {
    this.bookService.getBooks().subscribe({
      next: (books: Book[]) => (this.mostPopular = books),
    });
  }
  ngOnDestroy(): void {}
}
