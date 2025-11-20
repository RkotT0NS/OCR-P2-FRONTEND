import { Component } from "@angular/core";
import { eventToSignal, FieldComponent } from "../field/field.component";

@Component({
  selector: "app-password-override-field",
  standalone: true,
  templateUrl: "./password-override-field.component.html",
  styleUrl: "./password-override-field.component.css",
})
export class PasswordOverrideFieldComponent extends FieldComponent {
  valueChange(event?: InputEvent | Event) {
    eventToSignal((value: string) => {
      const errors = [];
      if (value.length < 1) {
        errors.push("no empty string");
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
    console.log("password field into/outro callback initialized");
  }
}
