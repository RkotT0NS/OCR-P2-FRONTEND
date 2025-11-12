import { Injectable } from "@angular/core";
import { Register } from "../models/Register";
import { Login } from "../models/Login";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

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
}
