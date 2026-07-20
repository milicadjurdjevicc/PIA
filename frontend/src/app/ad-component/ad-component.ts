import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ad-component',
  imports: [],
  templateUrl: './ad-component.html',
  styleUrl: './ad-component.css',
})
export class AdComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)

  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user){
      this.router.navigate(["/"])
    }
  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

}
