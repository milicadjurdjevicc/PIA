import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user-service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})

export class LoginComponent implements OnInit{
  private userService = inject(UserService)
  private router = inject(Router)

  ngOnInit(): void {
    localStorage.removeItem("user");
  }

  username: string = "";
  password: string = "";
  type: string = "";
  msg: string = "";

  login() {
    this.userService.login(this.username, this.password,this.type).subscribe((user) => {
      console.log("Dobijen odgovor")
      if (!user) {
        this.msg = 'Losi podaci';
      }
      else {
        if (user.type == this.type) {

          this.msg = '';
          localStorage.setItem('user', JSON.stringify(user));
          if (user.type== "athlete") {
            this.router.navigate(['athlete']);
          }
          else {
            this.router.navigate(['employee']);
          }
        }
        else {
          this.msg = 'Pogresan tip korisnika';
        }
      }
    })
  }

}
