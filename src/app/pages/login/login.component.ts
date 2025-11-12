// import { Component, DestroyRef, inject, OnInit } from "@angular/core";
import { Component, inject, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MaterialModule } from "../../shared/material.module";
import { UserService } from "../../core/service/user.service";
import { Login } from "../../core/models/Login";
import { jwtDecode } from "jwt-decode";
// import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Observable, catchError, of } from "rxjs"; // Import RxJS operators
import { HttpErrorResponse } from "@angular/common/http";
export interface LoginApiError {
  timestamp: string;
  details: string;
  message: string;
}
@Component({
  selector: "app-login",
  imports: [CommonModule, MaterialModule],
  templateUrl: "./login.component.html",
  standalone: true,
  styleUrl: "./login.component.css",
})
export class LoginComponent implements OnInit {
  private userService = inject(UserService);
  private formBuilder = inject(FormBuilder);

  errorMessage: string | undefined;
  isLoading = false;
  loginForm: FormGroup = new FormGroup({});
  submitted: boolean = false;

  constructor(private router: Router) {}

  ngOnInit() {
    this.loginForm = this.formBuilder.group({
      login: ["", Validators.required],
      password: ["", Validators.required],
    });
  }

  get form() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    // delete this.errorMessage;
    this.submitted = true;
    this.isLoading = true;

    if (this.loginForm.invalid) {
      this.isLoading = false;
      return;
    }
    const loginUser: Login = {
      login: this.loginForm.get("login")?.value,
      password: this.loginForm.get("password")?.value,
    };
    this.userService.login(loginUser).subscribe({
      next: (responseString) => {
        // 3. This runs on success. The 'responseString' is the string
        //    from your API.
        // this.isLoading = false;
        // this.serverResponse = responseString;
        console.log(jwtDecode(responseString));
        console.log("Server response:", responseString);
        localStorage.setItem("token", responseString);
        this.router.navigate(["/dashboard"]);
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        if (err?.error && typeof err.error === "string") {
          try {
            const apiError = JSON.parse(err.error) as LoginApiError;
            this.errorMessage = apiError.message || "Missing error message.";
          } catch (error) {
            this.errorMessage = "Failed to parse error message.";
          }
        } else if (err.status === 0) {
          // 2. Handle network errors
          this.errorMessage = "Could not connect to the server.";
        } else {
          // 3. Handle other server errors (e.g., 500, 404)
          this.errorMessage = `Error ${err.status}: ${err.statusText}`;
        }
      },
    });
  }

  onReset(): void {
    this.isLoading = false;
    this.submitted = false;
    this.loginForm.reset();
  }
}
