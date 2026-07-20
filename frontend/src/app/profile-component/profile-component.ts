import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router} from '@angular/router';

@Component({
  selector: 'app-profile-component',
  imports: [],
  templateUrl: './profile-component.html',
  styleUrl: './profile-component.css',
})
export class ProfileComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user){
      this.router.navigate(["/"])
    }
    console.log(this.user)
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
