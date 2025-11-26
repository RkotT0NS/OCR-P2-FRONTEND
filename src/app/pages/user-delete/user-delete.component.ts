import { Component } from "@angular/core";
import { MenuComponent } from "../../shared/private/menu/menu.component";

@Component({
  selector: "app-user-delete",
  standalone: true,
  templateUrl: "./user-delete.component.html",
  styleUrl: "./user-delete.component.css",
  imports: [MenuComponent],
})
export class UserDeleteComponent {
  delete(event: SubmitEvent) {
    //Add implementation here
  }
}
