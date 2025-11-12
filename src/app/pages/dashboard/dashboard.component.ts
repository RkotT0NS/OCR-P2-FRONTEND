// import { Component, DestroyRef, inject, OnInit } from "@angular/core";
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { MaterialModule } from "../../shared/material.module";
import { jwtDecode } from "jwt-decode";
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
  userLogin: string | undefined;

  constructor(private router: Router) {}

  ngOnInit() {
    const rawToken = localStorage.getItem("token");
    if (rawToken === null || rawToken.length === 0) {
      this.router.navigate(["/login"]);
      return;
    }
    console.log(jwtDecode(localStorage.getItem("token") || ""));
    const { sub, exp } = jwtDecode(rawToken) as { sub: string; exp: number };
    if (exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      this.router.navigate(["/login"]);
      return;
    }
    this.userLogin = sub || "unknown";
  }
}
