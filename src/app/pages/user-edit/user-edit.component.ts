import {
  Component,
  signal,
  WritableSignal,
  computed,
  inject,
  OnInit,
} from "@angular/core";
import { FirstNameFieldComponent } from "./first-name-field/first-name-field.component";
import { LastNameFieldComponent } from "./last-name-field/last-name-field.component";
import { LoginFieldComponent } from "./login-field/login-field.component";
import { ActivatedRoute, ParamMap, Router } from "@angular/router";
import { UserService } from "../../core/service/user.service";
import { CurrentUserDetails } from "../../core/models/CurrentUserDetails";
import { jwtDecode } from "jwt-decode";
import { PasswordOverrideFieldComponent } from "./password-override-field/password-override-field.component";
import { UpdateUser } from "../../core/models/UpdateUser";
import { MenuComponent } from "../../shared/private/menu/menu.component";

@Component({
  selector: "app-user-edit",
  standalone: true,
  templateUrl: "./user-edit.component.html",
  imports: [
    MenuComponent,
    FirstNameFieldComponent,
    LastNameFieldComponent,
    PasswordOverrideFieldComponent,
    LoginFieldComponent,
  ],
  styleUrl: "./user-edit.component.css",
})
export class UserEditComponent implements OnInit {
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

  route: ActivatedRoute = inject(ActivatedRoute);
  private userService = inject(UserService);
  userUuid: string | undefined;
  userEditionUnavailable: boolean = false;
  userDetails: CurrentUserDetails | undefined;
  constructor(private router: Router) {
    this.userUuid = this.route.snapshot.params["uuid"];
  }
  update(event: SubmitEvent) {
    event.preventDefault();
    const rawToken = localStorage.getItem("token");
    if (rawToken === null || rawToken.length === 0) {
      this.router.navigate(["/login"]);
      return;
    }

    const { exp } = jwtDecode(rawToken) as { exp: number };
    if (exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      this.router.navigate(["/login?token-expired"]);
      return;
    }
    const targetedForm = event.target as HTMLFormElement;
    const targettedFormData = new FormData(targetedForm);
    const [login, firstName, lastName, password] = [
      targettedFormData.get("login")?.toString() ?? undefined,
      targettedFormData.get("firstName")?.toString() ?? undefined,
      targettedFormData.get("lastName")?.toString() ?? undefined,
      targettedFormData.get("password")?.toString() ?? undefined,
    ];
    const user: UpdateUser = {
      login,
      firstName,
      lastName,
      password,
    };
    this.userService
      .saveEditableUser(rawToken, this.userUuid!, user)
      .subscribe(() => {
        this.firstNameUpdate.set(false);
        this.lastNameUpdate.set(false);
        this.passwordUpdate.set(false);
        this.loginUpdate.set(false);
      });
  }

  async ngOnInit() {
    // extract in a guard
    // <
    const rawToken = localStorage.getItem("token");
    if (rawToken === null || rawToken.length === 0) {
      this.router.navigate(["/login"]);
      return;
    }

    const { exp } = jwtDecode(rawToken) as { exp: number };
    if (exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      this.router.navigate(["/login?token-expired"]);
      return;
    }
    // >

    this.route.paramMap.subscribe((params: ParamMap) => {
      const uuid = params.get("uuid") ?? "unknown";
      this.userService.getEditableUser(rawToken, uuid).subscribe({
        next: (userDetails) => {
          this.userDetails = userDetails;
        },
        error: (error) => {
          this.userEditionUnavailable = true;
        },
      });
    });
  }
}
