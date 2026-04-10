import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: "app-genre-selector",
  templateUrl: "./genre-selector.component.html",
  styleUrls: ["./genre-selector.component.scss"],
})
export class GenreSelectorComponent {
  @Output() genreSelected = new EventEmitter<string>();

  sidebarOpen = false;

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  genres = [
    { name: "Fiction", icon: "📚" },
    { name: "Mystery ", icon: "🕵️‍♂️" },
    { name: "Fantasy ", icon: "🧙‍♂️" },
    { name: "Romance", icon: "❤️" },
    { name: "Historical", icon: "🏰" },
    { name: "Biography ", icon: "👤" },
    { name: "Religion ", icon: "🛐" },
    { name: "Self-Help", icon: "🌱" },
    { name: "Science ", icon: "🔬" },
    { name: "Business", icon: "💼" },
    { name: "Cooking", icon: "🍳" },
    { name: "Health", icon: "🧘‍♂️" },
  ];

  selectGenre(genre: string) {
    this.genreSelected.emit(genre);
  }
}
