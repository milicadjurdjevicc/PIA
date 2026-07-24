import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Product } from '../models/product';
import { Promotion } from '../models/promotion';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root',
})
export class CatalogService {

  uri = 'http://localhost:4000/catalog';

  private http = inject(HttpClient)

  getProducts(){
    return this.http.get<Product[]>(`${this.uri}/getProducts`)
  }

  getPromotions(){
    return this.http.get<Promotion[]>(`${this.uri}/getPromotions`)
  }

  getOrders(){
    return this.http.get<Order[]>(`${this.uri}/getOrders`)
  }

  insertProduct(product: Product){
    return this.http.post(`${this.uri}/insertProduct`, product)
  }

  insertPromotion(promotion: Promotion ){
    return this.http.post(`${this.uri}/insertPromotion`, promotion)
  }

  insertOrder(order: Order){
    return this.http.post(`${this.uri}/insertOrder`, order)
  }

  updateOrder(order: Order){
    return this.http.post(`${this.uri}/updateOrder`, order)
  }

  updateProduct(product: Product){
    return this.http.post(`${this.uri}/updateProduct`, product)
  }

  updatePromotion(promotion: Promotion){
    return this.http.post(`${this.uri}/updatePromotion`, promotion)
  }


  
}
