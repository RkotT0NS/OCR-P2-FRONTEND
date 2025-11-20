import { Component } from "@angular/core";
import { FirstNameFieldComponent } from "./first-name-field/first-name-field.component";
import { LastNameFieldComponent } from "./last-name-field/last-name-field.component";
import { PasswordFieldComponent } from "./password-field/password-field.component";
import { LoginFieldComponent } from "./login-field/login-field.component";

@Component({
  selector: "app-user-edit",
  standalone: true,
  templateUrl: "./user-edit.component.html",
  imports: [
    FirstNameFieldComponent,
    LastNameFieldComponent,
    PasswordFieldComponent,
    LoginFieldComponent,
  ],
  styleUrl: "./user-edit.component.css",
})
export class UserEditComponent {
  optionalFields: string[] = ["login", "firstName", "lastName", "password"];
  update(event?: SubmitEvent) {
    console.log({ event });
    if (typeof event !== "undefined") {
      event.preventDefault();
      const targetedForm = event.target as HTMLFormElement;
      console.log(Array.from(new FormData(targetedForm).keys()));
    }
  }
}
