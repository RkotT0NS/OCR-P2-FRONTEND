import { Component, Input, WritableSignal, signal } from "@angular/core";
import { ValidatorResult } from "../../../core/models/ValidatorResult";

@Component({
  selector: "app-field",
  standalone: false,
  templateUrl: "./field.component.html",
  styleUrl: "./field.component.css",
})
export class FieldComponent {
  editView: boolean = false;
  @Input() hasValidValue: WritableSignal<boolean> = signal(false);
  @Input() hasEditedValue: WritableSignal<boolean> = signal(this.editView);
  @Input() initialValue: string = "";
  intro: {
    pre?: (editView: boolean) => void;
    post?: (editView: boolean) => void;
  } | null = null;
  outro: {
    pre?: (editView: boolean) => void;
    post?: (editView: boolean) => void;
  } | null = null;

  edit(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }

    if (typeof this.intro?.pre === "function") {
      this.intro.pre(this.editView);
    }
    this.editView = true;

    if (typeof this.intro?.post === "function") {
      this.intro.post(this.editView);
    }
  }
  cancel(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }

    if (typeof this.outro?.pre === "function") {
      this.outro.pre(this.editView);
    }
    this.editView = false;

    if (typeof this.outro?.post === "function") {
      this.outro.post(this.editView);
    }
  }
}
export function eventToSignal(
  validator: (value: string) => ValidatorResult,
  validSignal: WritableSignal<boolean>,
) {
  return function valueChange(event?: InputEvent | Event) {
    if (typeof event !== "undefined") {
      const targetedInput = event.target as HTMLInputElement;
      validSignal.set(validator(targetedInput.value).success);
    }
  };
}

export function eventToValue(
  valueMapping: Record<string, WritableSignal<string>>,
) {
  return function valueChange(event?: InputEvent | Event) {
    if (typeof event !== "undefined") {
      const targetedInput = event.target as HTMLInputElement;
      if (typeof valueMapping[targetedInput.name]?.set === "function") {
        valueMapping[targetedInput.name].set(targetedInput.value);
      } else {
        console.error(`${targetedInput.name} is not mapped`);
      }
    }
  };
}
