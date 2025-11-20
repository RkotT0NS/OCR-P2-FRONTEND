import { Component } from "@angular/core";
import { eventToSignal, FieldComponent } from "../field/field.component";

@Component({
  selector: "app-last-name-field",
  standalone: true,
  templateUrl: "./last-name-field.component.html",
  styleUrl: "./last-name-field.component.css",
})
export class LastNameFieldComponent extends FieldComponent {
  valueChange(event?: InputEvent | Event) {
    const initialValue = this.initialValue;
    eventToSignal((value: string) => {
      const errors = [];
      if (value.length < 1) {
        errors.push("no empty string");
      }
      if (value === initialValue) {
        errors.push("new value must be different from previous value");
      }
      if (errors.length === 0) {
        return {
          success: true,
        };
      }
      return {
        success: false,
        errors,
      };
    }, this.hasValidValue)(event);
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
    console.log("last name field into/outro callback initialized");
  }
}
