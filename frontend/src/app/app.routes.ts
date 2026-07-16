import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { RegistrationComponent } from './registration-component/registration-component';
import { AthleteComponent } from './athlete-component/athlete-component';
import { EmployeeComponent } from './employee-component/employee-component';
import { ForgottenPasswordComponent } from './forgotten-password-component/forgotten-password-component';
import { ChangePasswordComponent } from './change-password-component/change-password-component';
import { StartComponent } from './start-component/start-component';

export const routes: Routes = [
    {path: "", component: StartComponent},
    {path: "login", component: LoginComponent},
    {path: "register", component: RegistrationComponent},
    {path: "athlete", component: AthleteComponent},
    {path: "employee", component: EmployeeComponent},
    {path: "forgot-password", component: ForgottenPasswordComponent},
    {path: "change-password", component: ChangePasswordComponent}
];
