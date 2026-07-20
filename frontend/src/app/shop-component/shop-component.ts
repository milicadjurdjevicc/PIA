import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';

@Component({
  selector: 'app-shop-component',
  imports: [],
  templateUrl: './shop-component.html',
  styleUrl: './shop-component.css',
})
export class ShopComponent implements OnInit {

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
