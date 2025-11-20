import { Component } from "@angular/core";
import { FieldComponent } from "../field/field.component";

@Component({
  selector: "app-password-field",
  standalone: true,
  templateUrl: "./password-field.component.html",
  styleUrl: "./password-field.component.css",
})
export class PasswordFieldComponent extends FieldComponent {
  public fieldValue: { new: string; current: string } | null = null;
}
