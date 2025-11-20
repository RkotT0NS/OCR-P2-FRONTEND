import { Component } from "@angular/core";
import { FieldComponent } from "../field/field.component";

@Component({
  selector: "app-login-field",
  standalone: true,
  templateUrl: "./login-field.component.html",
  styleUrl: "./login-field.component.css",
})
export class LoginFieldComponent extends FieldComponent {}
