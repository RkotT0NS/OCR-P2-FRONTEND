import { Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, ParamMap, Router } from "@angular/router";
import { UserDetails } from "../../core/models/UserDetails";
import { UserService } from "../../core/service/user.service";
import { jwtDecode } from "jwt-decode";

@Component({
  selector: "app-user-details",
  standalone: false,
  templateUrl: "./user-details.component.html",
  styleUrl: "./user-details.component.css",
})
export class UserDetailsComponent implements OnInit {
  route: ActivatedRoute = inject(ActivatedRoute);
  private userService = inject(UserService);
  userLogin: string | undefined;
  userDetails: UserDetails | undefined;
  constructor(private router: Router) {
    this.userLogin = this.route.snapshot.params["login"];
  }
  async ngOnInit() {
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

    this.route.paramMap.subscribe((params: ParamMap) => {
      const login = params.get("login") ?? "unknown";
      this.userService.getUser(rawToken, login).subscribe((userDetails) => {
        this.userDetails = userDetails;
      });
    });
  }
}
