import { Item } from "./item";

export class Order{
    user = "" //username
    status = "" // in progress/ ordered / picked up / cancelled
    items: Item[] = []
    facility = 0 //pib
    facility_name = ""
    date = new Date()
}