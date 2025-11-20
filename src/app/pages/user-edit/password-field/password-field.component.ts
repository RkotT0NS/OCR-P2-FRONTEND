import { Component, signal } from "@angular/core";
import { eventToValue, FieldComponent } from "../field/field.component";

@Component({
  selector: "app-password-field",
  standalone: true,
  templateUrl: "./password-field.component.html",
  styleUrl: "./password-field.component.css",
})
export class PasswordFieldComponent extends FieldComponent {
  private fields = {
    newPassword: signal(""),
    currentPassword: signal(""),
  };

  valueChange(event?: InputEvent | Event) {
    eventToValue(this.fields)(event);
    const errors: string[] = [];
    const newPassword: string = this.fields.newPassword();
    const currentPassword: string = this.fields.currentPassword();
    if (newPassword === currentPassword) {
      errors.push("new password must be distinct from current password");
    }

    if (newPassword.length < 1) {
      errors.push("new password must not be empty");
    }

    if (currentPassword.length < 1) {
      errors.push("current password must not be empty");
    }
    console.log({
      errors,
      newPassword,
      npL: newPassword.length,
      currentPassword,
      cpL: currentPassword.length,
    });
    if (errors.length === 0) {
      this.hasValidValue.set(true);
    } else {
      this.hasValidValue.set(false);
    }
  }
  ngOnInit(): void {
    this.intro = {
      post: (editView) => {
        this.hasEditedValue.set(editView);
      },
    };
    this.outro = {
      post: (editView) => {
        this.hasEditedValue.set(editView);
      },
    };
    console.log("password field into/outro callback initialized");
  }
}
