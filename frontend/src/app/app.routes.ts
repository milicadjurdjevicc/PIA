import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { RegistrationComponent } from './registration-component/registration-component';
import { ForgottenPasswordComponent } from './forgotten-password-component/forgotten-password-component';
import { ChangePasswordComponent } from './change-password-component/change-password-component';
import { StartComponent } from './start-component/start-component';
import { AdminLoginComponent } from './admin-login-component/admin-login-component';
import { AdminUserComponent } from './admin-user-component/admin-user-component';
import { AdminObjectComponent } from './admin-object-component/admin-object-component';
import { AdminSportComponent } from './admin-sport-component/admin-sport-component';
import { ProfileComponent } from './profile-component/profile-component';
import { AdComponent } from './ad-component/ad-component';
import { ShopComponent } from './shop-component/shop-component';
import { TrainigComponent } from './trainig-component/trainig-component';
import { ObjectComponent } from './object-component/object-component';
import { EmployeeCalendarComponent } from './employee-calendar-component/employee-calendar-component';
import { ReservationComponent } from './reservation-component/reservation-component';

export const routes: Routes = [
    {path: "", component: StartComponent},
    {path: "login", component: LoginComponent},
    {path: "register", component: RegistrationComponent},
    {path: "forgot-password", component: ForgottenPasswordComponent},
    {path: "change-password/:token", component: ChangePasswordComponent},
    {path: "admin-login", component: AdminLoginComponent},
    {path: "admin-user", component: AdminUserComponent},
    {path: "admin-object", component: AdminObjectComponent},   
    {path: "admin-sports",component: AdminSportComponent},
    {path: "profile", component:ProfileComponent},
    {path: "ads", component:AdComponent},
    {path: "shop", component:ShopComponent},
    {path: "training", component: TrainigComponent},
    {path: "object", component: ObjectComponent},
    {path: "calendar", component: EmployeeCalendarComponent},
    {path: "reservations", component: ReservationComponent}
];
