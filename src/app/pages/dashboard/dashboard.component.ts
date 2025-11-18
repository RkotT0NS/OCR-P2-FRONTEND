// import { Component, DestroyRef, inject, OnInit } from "@angular/core";
import { Component, OnInit, inject } from "@angular/core";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { MaterialModule } from "../../shared/material.module";
import { jwtDecode } from "jwt-decode";
import { UserService } from "../../core/service/user.service";
import { CurrentUserDetails } from "../../core/models/CurrentUserDetails";
export interface LoginApiError {
  timestamp: string;
  details: string;
  message: string;
}
@Component({
  selector: "app-login",
  imports: [CommonModule, MaterialModule],
  templateUrl: "./dashboard.component.html",
  standalone: true,
  styleUrl: "./dashboard.component.css",
})
export class DashboardComponent implements OnInit {
  private userService = inject(UserService);
  userLogin: string | undefined;
  userList: string[] | undefined;
  currentUserDetails: CurrentUserDetails | undefined;

  constructor(private router: Router) {}

  logout(): void {
    localStorage.removeItem("token");
    this.router.navigate(["/login"]);
  }
  async ngOnInit() {
    const rawToken = localStorage.getItem("token");
    if (rawToken === null || rawToken.length === 0) {
      this.router.navigate(["/login"]);
      return;
    }

    const { sub, exp } = jwtDecode(rawToken) as { sub: string; exp: number };
    if (exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      this.router.navigate(["/login?token-expired"]);
      return;
    }
    this.userService.getUsers(rawToken).subscribe((userList) => {
      this.userList = userList.filter(
        (otherUserLogin) => otherUserLogin !== this.userLogin,
      );
    });
    this.userService
      .getCurrentUser(rawToken)
      .subscribe((currentUserDetails) => {
        this.currentUserDetails = {
          ...currentUserDetails,
          created_at: Intl.DateTimeFormat("en-US", {
            dateStyle: "full",
            timeStyle: "long",
          }).format(new Date(currentUserDetails.created_at)),
          updated_at: Intl.DateTimeFormat("en-US", {
            dateStyle: "full",
            timeStyle: "long",
          }).format(new Date(currentUserDetails.updated_at)),
        };
      });
    this.userLogin = sub || "unknown";
  }
}
