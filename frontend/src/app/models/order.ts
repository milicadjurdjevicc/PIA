import { Item } from "./item";
import { User } from "./user";

export class Order{
    user: User | null = null
    status = "" // in progress/ ordered / picked up / cancelled
    items: Item[] = []
}