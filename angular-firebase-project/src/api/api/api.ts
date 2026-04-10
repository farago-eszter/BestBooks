export * from './book.service';
import { BookService } from './book.service';
export * from './rating.service';
import { RatingService } from './rating.service';
export * from './user.service';
import { UserService } from './user.service';
export const APIS = [BookService, RatingService, UserService];
