import { Facility } from "./facility"
import { Sport } from "./sport"

export class Product{
    id = 0
    name = ""
    price = 0
    sport: Sport | null =null
    picture = ""
    availability = 0
    facility: Facility | null = null
}