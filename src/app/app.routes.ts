import { Routes } from "@angular/router";
import { RegisterComponent } from "./pages/register/register.component";
import { LoginComponent } from "./pages/login/login.component";
import { DashboardComponent } from "./pages/dashboard/dashboard.component";

// import { AppComponent } from "./app.component";
import { UserDetailsComponent } from "./pages/user-details/user-details.component";
import { UserEditComponent } from "./pages/user-edit/user-edit.component";
import { HomeComponent } from "./pages/home/home.component";
import { UserDeleteComponent } from "./pages/user-delete/user-delete.component";
import { authGuard } from "./auth.guard";

export const routes: Routes = [
  {
    path: "",
    component: HomeComponent,
  },
  {
    path: "register",
    component: RegisterComponent,
  },
  {
    path: "login",
    component: LoginComponent,
  },
  {
    path: "dashboard",
    component: DashboardComponent,
    canActivate: [authGuard],
  },
  {
    path: "dashboard/delete",
    component: UserDeleteComponent,
    canActivate: [authGuard],
  },
  {
    path: "dashboard/user/:uuid",
    component: UserDetailsComponent,
    canActivate: [authGuard],
  },
  {
    path: "dashboard/delete/:uuid",
    component: UserDeleteComponent,
    canActivate: [authGuard],
  },
  {
    path: "dashboard/edit/:uuid",
    component: UserEditComponent,
    canActivate: [authGuard],
  },
];
