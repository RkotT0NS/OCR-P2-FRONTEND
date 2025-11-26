import { Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, ParamMap, Router } from "@angular/router";
import { UserDetails } from "../../core/models/UserDetails";
import { UserService } from "../../core/service/user.service";
import { jwtDecode } from "jwt-decode";
import { MenuComponent } from "../../shared/private/menu/menu.component";

@Component({
  selector: "app-user-details",
  standalone: true,
  templateUrl: "./user-details.component.html",
  styleUrl: "./user-details.component.css",
  imports: [MenuComponent],
})
export class UserDetailsComponent implements OnInit {
  route: ActivatedRoute = inject(ActivatedRoute);
  private userService = inject(UserService);
  userUuid: string | undefined;
  userDetails: UserDetails | undefined;
  constructor(private router: Router) {
    this.userUuid = this.route.snapshot.params["uuid"];
  }
  async ngOnInit() {
    // extract in a guard
    // <
    const rawToken = localStorage.getItem("token");
    if (rawToken === null || rawToken.length === 0) {
      this.router.navigate(["/login"]);
      return;
    }

    const { sub, exp } = jwtDecode(rawToken) as { sub: string; exp: number };
    if (exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      this.router.navigate(["/login?token-expired"]);
      return;
    }
    // >

    this.route.paramMap.subscribe((params: ParamMap) => {
      const uuid = params.get("uuid") ?? "unknown";
      this.userService.getUser(rawToken, uuid).subscribe((userDetails) => {
        this.userDetails = userDetails;
      });
    });
  }
}
