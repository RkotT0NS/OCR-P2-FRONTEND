// import { Component, DestroyRef, inject, OnInit } from "@angular/core";
import {
  Component,
  OnInit,
  WritableSignal,
  computed,
  inject,
  signal,
} from "@angular/core";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { MaterialModule } from "../../shared/material.module";
import { jwtDecode } from "jwt-decode";
import { UserService } from "../../core/service/user.service";
import { CurrentUserDetails } from "../../core/models/CurrentUserDetails";
import { FirstNameFieldComponent } from "../user-edit/first-name-field/first-name-field.component";
import { LastNameFieldComponent } from "../user-edit/last-name-field/last-name-field.component";
import { PasswordFieldComponent } from "../user-edit/password-field/password-field.component";
import { LoginFieldComponent } from "../user-edit/login-field/login-field.component";
import { UserListItem } from "../../core/models/UserListItem";
import { getTokenInformation } from "../../auth.guard";
export interface LoginApiError {
  timestamp: string;
  details: string;
  message: string;
}
@Component({
  selector: "app-login",
  imports: [
    CommonModule,
    MaterialModule,
    FirstNameFieldComponent,
    LastNameFieldComponent,
    PasswordFieldComponent,
    LoginFieldComponent,
  ],
  templateUrl: "./dashboard.component.html",
  standalone: true,
  styleUrl: "./dashboard.component.css",
})
export class DashboardComponent implements OnInit {
  //edition signals
  firstNameUpdate: WritableSignal<boolean> = signal(false);
  firstNameValid: WritableSignal<boolean> = signal(false);

  lastNameUpdate: WritableSignal<boolean> = signal(false);
  lastNameValid: WritableSignal<boolean> = signal(false);

  passwordUpdate: WritableSignal<boolean> = signal(false);
  passwordValid: WritableSignal<boolean> = signal(false);

  loginUpdate: WritableSignal<boolean> = signal(false);
  loginValid: WritableSignal<boolean> = signal(false);

  isUncommittedUpdateValid = computed(
    () =>
      !(
        (this.firstNameUpdate() && !this.firstNameValid()) ||
        (this.lastNameUpdate() && !this.lastNameValid()) ||
        (this.passwordUpdate() && !this.passwordValid()) ||
        (this.loginUpdate() && !this.loginValid())
      ),
  );
  hasUncommittedUpdate = computed(
    () =>
      this.firstNameUpdate() ||
      this.lastNameUpdate() ||
      this.passwordUpdate() ||
      this.loginUpdate(),
  );
  isUpdatable = computed(
    () => this.hasUncommittedUpdate() && this.isUncommittedUpdateValid(),
  );
  private userService = inject(UserService);
  userLogin: string | undefined;
  userUuid: string | undefined;
  userList: UserListItem[] | undefined;
  currentUserDetails: CurrentUserDetails | undefined;

  constructor(private router: Router) {}
  update(event: SubmitEvent) {
    event.preventDefault();
    const tokenInformation = getTokenInformation();
    if (tokenInformation === false) {
      this.router.navigate(["/login"]);
      return;
    }

    const formData = new FormData(event.target as HTMLFormElement);
    const firstName: string | undefined =
      (formData.get("firstName") as string) ?? undefined;
    const lastName: string | undefined =
      (formData.get("lastName") as string) ?? undefined;
    const login: string | undefined =
      (formData.get("login") as string) ?? undefined;
    const currentPassword: string | undefined =
      (formData.get("currentPassword") as string) ?? undefined;
    const newPassword: string | undefined =
      (formData.get("newPassword") as string) ?? undefined;

    this.userService
      .saveUser(tokenInformation.value, {
        firstName,
        lastName,
        login,
        currentPassword,
        newPassword,
      })
      .subscribe(() => {
        if (typeof this.currentUserDetails !== "undefined") {
          if (typeof firstName === "string") {
            this.currentUserDetails.firstName = firstName;
          }
          if (typeof lastName === "string") {
            this.currentUserDetails.lastName = lastName;
          }
          if (typeof login === "string") {
            this.currentUserDetails.login = login;
          }
        }
        this.firstNameUpdate.set(false);
        this.lastNameUpdate.set(false);
        this.passwordUpdate.set(false);
        this.loginUpdate.set(false);
      });
  }
  logout(event: MouseEvent): void {
    event.preventDefault();
    localStorage.removeItem("token");
    this.router.navigate(["/login"]);
  }
  async ngOnInit() {
    const tokenInformation = getTokenInformation();
    if (tokenInformation === false) {
      this.router.navigate(["/login"]);
      return;
    }
    this.userUuid = tokenInformation.uuid;
    this.userService.getUsers(tokenInformation.value).subscribe((userList) => {
      this.userList = userList.filter(
        (otherUser) => otherUser.uuid !== this.userUuid,
      );
    });
    this.userService
      .getCurrentUser(tokenInformation.value)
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
  }
}
