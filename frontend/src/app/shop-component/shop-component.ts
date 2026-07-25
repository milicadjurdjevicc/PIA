import { Component, inject, OnInit } from '@angular/core';
import { User } from '../models/user';
import { Router } from '@angular/router';
import { Product } from '../models/product';
import { Promotion } from '../models/promotion';
import { Order } from '../models/order';
import { FacilityService } from '../services/facility-service';
import { CatalogService } from '../services/catalog-service';
import { firstValueFrom } from 'rxjs';
import { Facility } from '../models/facility';
import { FormsModule } from '@angular/forms';
import { SportTrainerService } from '../services/sport-trainer-service';
import { DatePipe } from '@angular/common';
import { Item } from '../models/item';

@Component({
  selector: 'app-shop-component',
  imports: [FormsModule, DatePipe],
  templateUrl: './shop-component.html',
  styleUrl: './shop-component.css',
})
export class ShopComponent implements OnInit {

  user: User | null= null;
  router = inject(Router)

  all_products: Product[] = []
  products: Product[] = []
  promotions: Promotion[] = []
  facilities: Facility[] = []
  selected_sports: string[] = []
  basket: Order[] = []
  sports: string[] = []
  orders: Order[] = []
  

  new_product: Product = new Product()
  new_promotion: Promotion = new Promotion()
  date_from = ""
  date_to = ""
  editingItemKey: string | null = null

  page = ""
  msg = ""

  image_preview: string | null = null
  insert = false
  selected_product: Product | null = null
  selected_promotion: Promotion | null = null

  facilityService = inject(FacilityService)
  catalogService = inject(CatalogService)
  stService = inject(SportTrainerService)

  apply_promotions(){
    const now = new Date()

    for (const product of this.products) {
      // price ostaje originalna, discounted_price je trenutna efektivna cena.
      product.discounted_price = product.price

      const applicablePromotions = this.promotions.filter((promotion) => {
        const from = new Date(promotion.valid_from)
        const to = new Date(promotion.valid_to)

        return (
          from <= now &&
          to >= now &&
          product.sport.includes(promotion.sport) &&
          product.facility === promotion.facility
        )
      })

      for (const promotion of applicablePromotions) {
        let promotedPrice = product.price

        if (
          promotion.discount_type === "fixed" ||
          promotion.discount_type === "absolute"
        ) {
          promotedPrice = product.price - promotion.discount
        } else if (promotion.discount_type === "percentage") {
          promotedPrice =
            product.price * (1 - promotion.discount / 100)
        }

        promotedPrice = Math.max(
          0,
          Math.round(promotedPrice * 100) / 100
        )

        if (promotedPrice < product.discounted_price) {
          product.discounted_price = promotedPrice
        }
      }
    }
  }

  private effectiveProductPrice(product: Product) {
    return (
      product.discounted_price >= 0 &&
      product.discounted_price < product.price
    )
      ? product.discounted_price
      : product.price
  }

  private syncBasketPrices() {
    for (const order of this.basket) {
      for (const item of order.items) {
        const product = this.products.find(
          candidate =>
            candidate.name === item.name &&
            candidate.facility === order.facility
        )

        if (product) {
          item.price = this.effectiveProductPrice(product)
        }
      }
    }

    localStorage.setItem('basket', JSON.stringify(this.basket))
  }


  async ngOnInit(){
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!this.user || this.user.type === "admin"){
      this.router.navigate(["/"])
      return
    }

    
    this.all_products = await firstValueFrom(this.catalogService.getProducts())
    this.products = this.all_products
    this.promotions = await firstValueFrom(this.catalogService.getPromotions())
    let sports = await firstValueFrom(this.stService.getSports())
    for (let s of sports){
      this.sports.push(s.name)
    }

    if (this.user.type === "athlete"){
      this.page = "catalog"
      this.apply_promotions()
      this.basket = localStorage.getItem('basket') ? JSON.parse(localStorage.getItem('basket')!) : []
      this.syncBasketPrices()

    }
    else{
      this.page = "products"
      this.facilities = await firstValueFrom(this.facilityService.getForEmployee(this.user.username))
      this.products = this.products.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
      this.promotions = this.promotions.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
      this.orders = await firstValueFrom(this.catalogService.getOrders())
      this.orders = this.orders.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
      this.sort_orders()
    }

  }

  logout(){
    localStorage.removeItem('user');
    this.user = null;
  }

  change_page(page: string){
    this.page = page
    this.new_product = new Product()
    this.new_promotion = new Promotion()
    this.msg = ""
    this.image_preview = ""
    this.selected_sports = []
    this.selected_product = null
    this.insert = false
  }

  edit_product(product: Product){
    this.selected_product = product
  }

  async save_product(){
    this.msg = ""
    if (this.new_product.name === "" || this.selected_sports.length === 0 || this.new_product.facility_name === ""){
      this.msg = "Sva polja moraju biti popunjena"
      return
    }

    if (this.new_product.price <= 0 ){
      this.msg = "Cena mora biti veca od 0"
      return
    }

    if (this.new_product.availability < 0){
      this.msg = "Dostupnost ne moze biti manja od 0"
      return
    }

    this.new_product.facility = this.facilities.find(f=>f.name === this.new_product.facility_name)!.pib
    this.new_product.sport = this.selected_sports
    this.new_product.picture = this.image_preview || ""

    await firstValueFrom(this.catalogService.insertProduct(this.new_product))
    this.products = await firstValueFrom(this.catalogService.getProducts())
    this.products = this.products.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
    this.insert = false
    this.selected_product = null

  }

  select_sport(sport: string) {

    if (this.selected_sports.includes(sport)) {
        this.selected_sports = this.selected_sports.filter(s => s !== sport);
    } else{
        this.selected_sports.push(sport);
    }
  }

  image_selected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    let selected_file = input.files[0];

    const reader = new FileReader();

    reader.onload = () => {
      this.image_preview = reader.result as string;
      this.user!.image = this.image_preview;
    };

    reader.readAsDataURL(selected_file);
    this.new_product.picture = this.image_preview || "";
  }

  toggle_insert(){
    this.insert = !this.insert
    this.new_product = new Product()
    this.new_promotion = new Promotion()
    this.image_preview = ""
    this.selected_sports = []
  }

  async update_product(product: Product){
    if (product.availability < 0){
      alert("Dostupnost ne moze biti manja od 0")
      return
    }
    if (product.price <= 0 ){
      alert("Cena mora biti veca od 0")
      return
    }
    await firstValueFrom(this.catalogService.updateProduct(product))
    this.products = await firstValueFrom(this.catalogService.getProducts())
    this.products = this.products.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))

  }

  async save_promotion(){
    this.msg = ""

    if (this.new_promotion.name === "" || this.new_promotion.sport === "" || this.new_promotion.facility_name === "" || this.new_promotion.discount_type === "" || this.date_from === "" || this.date_to === ""){
      this.msg = "Sva polja moraju biti popunjena"
      return
    }

    if (this.new_promotion.discount <= 0 ){
      this.msg = "Popust mora biti veci od 0"
      return
    }

    if (this.new_promotion.discount_type === "percentage" && this.new_promotion.discount > 100){
      this.msg = "Popust u procentima ne moze biti veci od 100"
      return
    }

    this.new_promotion.valid_from = new Date(this.date_from)
    this.new_promotion.valid_to = new Date(this.date_to)

    if (this.new_promotion.valid_from >= this.new_promotion.valid_to){
      this.msg = "Datum od kada vazi promocija mora biti pre datuma do kada vazi promocija"
      return
    }

    if (this.new_promotion.valid_from < new Date()){
      this.msg = "Datum od kada vazi promocija ne moze biti u proslosti"
      return
    }

    this.new_promotion.facility = this.facilities.find(f=>f.name === this.new_promotion.facility_name)!.pib

    await firstValueFrom(this.catalogService.insertPromotion(this.new_promotion))
    this.promotions = await firstValueFrom(this.catalogService.getPromotions())
    this.promotions = this.promotions.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
    this.insert = false

  }

  async update_promotion(promotion: Promotion){
    if (promotion.discount <= 0 ){
      alert("Popust mora biti veci od 0")
      return
    }
    if (promotion.discount_type === "percentage" && promotion.discount > 100){
      alert("Popust u procentima ne moze biti veci od 100")
      return
    }

    if (this.date_from !== ""){
      promotion.valid_from = new Date(this.date_from)
    }
    if (this.date_to !== ""){
      promotion.valid_to = new Date(this.date_to)
    }

    if (promotion.valid_from >= promotion.valid_to){
      alert("Datum od kada vazi promocija mora biti pre datuma do kada vazi promocija")
      return
    }
    if (promotion.valid_from < new Date()){
      alert("Datum od kada vazi promocija ne moze biti u proslosti")
      return
    }
    await firstValueFrom(this.catalogService.updatePromotion(promotion))
    this.promotions = await firstValueFrom(this.catalogService.getPromotions())
    this.promotions = this.promotions.filter(p=>this.facilities.map(f=>f.pib).includes(p.facility))
  }

  edit_promotion(promotion: Promotion){
    this.selected_promotion = promotion
  }

  async add_to_basket(product: Product, quantity: HTMLInputElement){
    this.basket = localStorage.getItem('basket') ? JSON.parse(localStorage.getItem('basket')!) : []
    let q = parseInt(quantity.value)

    if (q <= 0){
      return
    }

    if (q > product.availability){
      alert("Nema dovoljno proizvoda na stanju")
      return
    }

    product.availability -= q
    await firstValueFrom(this.catalogService.updateProduct(product))
    this.products = await firstValueFrom(this.catalogService.getProducts())
    this.apply_promotions()

    let order = this.basket.find(o=>o.facility === product.facility)
    if (!order){
      order = new Order()
      order.facility = product.facility
      order.items = []
      order.user = this.user!.username
      order.facility_name = product.facility_name
      order.status = "u korpi"
      this.basket.push(order)
    }


    let existing_item = order.items.find(i=>i.name === product.name)
    if (existing_item){
      existing_item.count += q
      existing_item.price = this.effectiveProductPrice(product)
    }
    else{
      let item = {
        name: product.name,
        price: this.effectiveProductPrice(product),
        sport: product.sport,
        picture: product.picture,
        count: q
      }
      order.items.push(item)
    }

    localStorage.setItem('basket', JSON.stringify(this.basket))


  }

  async update_basket(quantity: HTMLInputElement, item: Item, facility: number){
    const q = Number(quantity.value)
    if (!Number.isInteger(q) || q < 0) {
      alert("Količina mora biti ceo broj koji nije manji od 0")
      return
    }

    const currentProducts = await firstValueFrom(
      this.catalogService.getProducts()
    )
    const product = currentProducts.find(
      p => p.name === item.name && p.facility === facility
    )

    if (!product) {
      alert("Proizvod više nije dostupan")
      return
    }

    if (product.availability + item.count < q){
      alert("Nema dovoljno proizvoda na stanju")
      return
    }

    product.availability += item.count - q
    await firstValueFrom(this.catalogService.updateProduct(product))
    this.all_products = await firstValueFrom(this.catalogService.getProducts())
    this.products = this.all_products
    this.apply_promotions()
    this.syncBasketPrices()
    if (q === 0){
      let order = this.basket.find(o=>o.facility === facility)
      order!.items = order!.items.filter(i=>i.name !== item.name)
      if (order!.items.length === 0){
        this.basket = this.basket.filter(o=>o.facility !== facility)
      }
    }
    else{
      item.count = q
    }
    localStorage.setItem('basket', JSON.stringify(this.basket))
    this.editingItemKey = null
  }

  basketItemKey(facility: number, item: Item) {
    return `${facility}-${item.name}`
  }

  editBasketItem(facility: number, item: Item) {
    this.editingItemKey = this.basketItemKey(facility, item)
  }

  cancelBasketEdit() {
    this.editingItemKey = null
  }

  async order_items(){
    for (let order of this.basket){
      order.status = "poruceno"
      order.date = new Date()
      await firstValueFrom(this.catalogService.insertOrder(order))
    }
    this.basket = []
    localStorage.setItem('basket', JSON.stringify(this.basket))

  }

  basket_price(){
    return this.basket.reduce(
      (total, order) => total + order.items.reduce(
        (orderTotal, item) => orderTotal + item.price * item.count,
        0
      ),
      0
    )
  }

  async update_order_status(order: Order, status: string){
    order.status = status
    await firstValueFrom(this.catalogService.updateOrder(order))
    if (status === "otkazano"){
      let products = await firstValueFrom(this.catalogService.getProducts())
      for (let item of order.items){
        let product = products.find(p=>p.name === item.name && p.facility === order.facility)
        product!.availability += item.count
        await firstValueFrom(this.catalogService.updateProduct(product!))
      }
    }
    this.sort_orders()
  }

  order_price(order: Order): number {
    return order.items.reduce((total, item) => total + item.price * item.count, 0)
  }

  private sort_orders(): void {
    this.orders.sort((first, second) => {
      const firstFinished = first.status === "isporuceno" || first.status === "otkazano"
      const secondFinished = second.status === "isporuceno" || second.status === "otkazano"
      return Number(firstFinished) - Number(secondFinished)
    })
  }

  filter_by_sport(){
    this.products = this.all_products.filter(p =>
      this.selected_sports.some(s =>
        p.sport.includes(s)
      )
    );

  }
}
