import { Component } from "@angular/core";
import { FieldComponent } from "../field/field.component";

@Component({
  selector: "app-first-name-field",
  standalone: true,
  templateUrl: "./first-name-field.component.html",
  styleUrl: "./first-name-field.component.css",
})
export class FirstNameFieldComponent extends FieldComponent {}
