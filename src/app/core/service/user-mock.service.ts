import { Register } from "../models/Register";
import { Login } from "../models/Login";
import { UserListItem } from "../models/UserListItem";
import { Observable, of } from "rxjs";
import { UserDetails } from "../models/UserDetails";
import { CurrentUserDetails } from "../models/CurrentUserDetails";
import { UpdateUser } from "../models/UpdateUser";
import { UpdateCurrentUser } from "../models/UpdateCurrentUser";

export class UserMockService {
  constructor(...params: any[]) {
    console.log(params); // Initialize any necessary properties or services here
  }
  register(user: Register): Observable<Object> {
    return of();
  }
  login(user: Login): Observable<string> {
    return of();
  }
  getUsers(token: string): Observable<UserListItem[]> {
    return of();
  }
  getUser(token: string, userUuid: string): Observable<UserDetails> {
    return of();
  }
  getEditableUser(
    token: string,
    userUuid: string,
  ): Observable<CurrentUserDetails> {
    return of();
  }
  saveEditableUser(
    token: string,
    userUuid: string,
    user: UpdateUser,
  ): Observable<UserDetails> {
    return of();
  }
  deleteEditableUser(token: string, userUuid: string): Observable<Object> {
    return of();
  }
  saveUser(token: string, user: UpdateCurrentUser): Observable<UserDetails> {
    return of();
  }
  getCurrentUser(token: string): Observable<CurrentUserDetails> {
    return of();
  }
  deleteCurrentUser(token: string): Observable<Object> {
    return of();
  }
}
