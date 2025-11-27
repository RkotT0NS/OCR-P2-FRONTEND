import { Component, inject } from "@angular/core";
import { MenuComponent } from "../../shared/private/menu/menu.component";
import { ActivatedRoute, Router } from "@angular/router";
import { UserService } from "../../core/service/user.service";
import {
  getTokenInformation,
  removeDecodedTokenValues,
} from "../../auth.guard";

@Component({
  selector: "app-user-delete",
  standalone: true,
  templateUrl: "./user-delete.component.html",
  styleUrl: "./user-delete.component.css",
  imports: [MenuComponent],
})
export class UserDeleteComponent {
  route: ActivatedRoute = inject(ActivatedRoute);
  private userService = inject(UserService);
  userUuid: string | undefined;
  deletionSuccess: boolean | undefined;
  constructor(private router: Router) {
    console.log(this.route.snapshot.params["uuid"]);
    this.userUuid = this.route.snapshot.params["uuid"];
  }
  delete(event: SubmitEvent) {
    event.preventDefault();

    const tokenInformation = getTokenInformation();
    if (tokenInformation === false) {
      this.router.navigate(["/login"]);
      return;
    }
    if (typeof this.userUuid === "string") {
      this.userService
        .deleteEditableUser(tokenInformation.value, this.userUuid)
        .subscribe({
          next: (response) => {
            console.log({ response });
            this.deletionSuccess = true;
          },
          error: (error) => {
            console.log({ error });
            this.deletionSuccess = false;
          },
        });
    } else {
      this.userService.deleteCurrentUser(tokenInformation.value).subscribe({
        next: (response) => {
          removeDecodedTokenValues();
          console.log({ response });
          this.deletionSuccess = true;
        },
        error: (error) => {
          console.log({ error });
          this.deletionSuccess = false;
        },
      });
    }
    //Add implementation here
  }
}
