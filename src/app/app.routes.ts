import { Routes } from "@angular/router";
import { RegisterComponent } from "./pages/register/register.component";
import { LoginComponent } from "./pages/login/login.component";
import { DashboardComponent } from "./pages/dashboard/dashboard.component";

import { AppComponent } from "./app.component";
import { UserDetailsComponent } from "./pages/user-details/user-details.component";
import { UserEditComponent } from "./pages/user-edit/user-edit.component";
import { UserDeleteComponent } from "./pages/user-delete/user-delete.component";

export const routes: Routes = [
  {
    path: "",
    component: AppComponent,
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
  },
  {
    path: "dashboard/delete",
    component: UserDeleteComponent,
  },
  {
    path: "dashboard/user/:uuid",
    component: UserDetailsComponent,
  },
  {
    path: "dashboard/edit/:uuid",
    component: UserEditComponent,
  },
];
