import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { AppRoutingModule } from "./app-routing.module";
import { AppComponent } from "./app.component";
import { getAuth, provideAuth } from "@angular/fire/auth";
import { UserComponent } from "./components/user/user.component";
import { UserRegComponent } from "./components/user/user-reg/user-reg.component";
import { ToastrModule } from "ngx-toastr";
import { UserLoginComponent } from "./components/user/user-login/user-login.component";
import { HomeComponent } from "./components/home/home.component";
import { ProfileComponent } from "./components/profile/profile.component";
import { BookshelfComponent } from "./components/bookshelf/bookshelf.component";
import { ProfileInfoComponent } from "./components/profile-info/profile-info.component";
import { MyRewievsComponent } from "./components/my-reviews/my-reviews.component";
import { FooterComponent } from "./components/footer/footer.component";
import { BookCardComponent } from "./components/book-card/book-card.component";
import { CarouselComponent } from "./components/carousel/carousel.component";
import { GenreSelectorComponent } from "./components/genre-selector/genre-selector.component";
import { HeroComponent } from "./components/hero/hero.component";
import { DiscoverMainComponent } from "./components/discover-main/discover-main.component";
import { SearchBarComponent } from "./components/search-bar/search-bar.component";
import { provideHttpClient } from "@angular/common/http";
import { NavbarComponent } from "./components/navbar/navbar.component";
import { StarsComponent } from "./components/stars/stars.component";
import { BookDetailsComponent } from "./components/book-details/book-details.component";
import { ToastComponent } from "./components/toast/toast.component";
import { NgSelectModule } from "@ng-select/ng-select";
import { CommonModule } from "@angular/common";
import { BookSliderComponent } from "./components/book-slider/book-slider.component";
import { Configuration } from "../api/configuration";

function apiConfigFactory() {
  return new Configuration({
    accessToken: () => localStorage.getItem("token") || "",
  });
}
@NgModule({
  declarations: [
    AppComponent,
    BookDetailsComponent,
    StarsComponent,
    ProfileComponent,
    BookshelfComponent,
    ProfileInfoComponent,
    MyRewievsComponent,
    FooterComponent,
    BookCardComponent,
    CarouselComponent,
    GenreSelectorComponent,
    HeroComponent,
    DiscoverMainComponent,
    SearchBarComponent,
    StarsComponent,
    BookDetailsComponent,
    NavbarComponent,
    HomeComponent,
    UserComponent,
    UserRegComponent,
    UserLoginComponent,
    ToastComponent,
    BookSliderComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ToastrModule.forRoot(),
    ReactiveFormsModule,
    ToastrModule,
    FormsModule,
    NgSelectModule,
    CommonModule,
  ],

  providers: [
    provideHttpClient(),
    provideAuth(() => getAuth()),
    provideHttpClient(),
    { provide: Configuration, useFactory: apiConfigFactory },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
