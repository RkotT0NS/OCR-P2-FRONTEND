import { Component } from "@angular/core";
import { FieldComponent } from "../field/field.component";

@Component({
  selector: "app-last-name-field",
  standalone: true,
  templateUrl: "./last-name-field.component.html",
  styleUrl: "./last-name-field.component.css",
})
export class LastNameFieldComponent extends FieldComponent {}
