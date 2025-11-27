import { Injectable } from "@angular/core";
import { Register } from "../models/Register";
import { Login } from "../models/Login";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { CurrentUserDetails } from "../models/CurrentUserDetails";
import { UserDetails } from "../models/UserDetails";
import { UpdateCurrentUser } from "../models/UpdateCurrentUser";
import { UserListItem } from "../models/UserListItem";
import { UpdateUser } from "../models/UpdateUser";

@Injectable({
  providedIn: "root",
})
export class UserService {
  constructor(private httpClient: HttpClient) {}

  register(user: Register): Observable<Object> {
    return this.httpClient.post("/api/register", user);
  }
  login(user: Login): Observable<string> {
    return this.httpClient.post<string>("/api/login", user, {
      // The 'as json' below is a known workaround for a TS typing issue with text wich
      // implies usage of ArrayBuffer
      responseType: "text" as "json",
    });
  }
  getUsers(token: string): Observable<UserListItem[]> {
    return this.httpClient.get<UserListItem[]>("/users", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  getUser(token: string, userUuid: string): Observable<UserDetails> {
    return this.httpClient.get<UserDetails>(`/user/${userUuid}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  getEditableUser(
    token: string,
    userUuid: string,
  ): Observable<CurrentUserDetails> {
    return this.httpClient.get<CurrentUserDetails>(`/api/manage/${userUuid}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  saveEditableUser(
    token: string,
    userUuid: string,
    user: UpdateUser,
  ): Observable<UserDetails> {
    return this.httpClient.put<UserDetails>(`/api/manage/${userUuid}`, user, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  deleteEditableUser(token: string, userUuid: string): Observable<Object> {
    return this.httpClient.delete<Object>(`/api/manage/${userUuid}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  saveUser(token: string, user: UpdateCurrentUser): Observable<UserDetails> {
    return this.httpClient.put<UserDetails>(`/me`, user, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  getCurrentUser(token: string): Observable<CurrentUserDetails> {
    return this.httpClient.get<CurrentUserDetails>("/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  deleteCurrentUser(token: string): Observable<Object> {
    return this.httpClient.delete<Object>("/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
