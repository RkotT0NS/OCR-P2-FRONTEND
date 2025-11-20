import { Component } from "@angular/core";

@Component({
  selector: "app-field",
  standalone: false,
  templateUrl: "./field.component.html",
  styleUrl: "./field.component.css",
})
export class FieldComponent {
  editView: boolean = false;
  edit(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }
    this.editView = true;
  }
  cancel(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }
    this.editView = false;
  }
}
