import { Facility } from "./facility"
import { Sport } from "./sport"

export class Promotion{
    name = ""
    facility: Facility | null = null
    valid_from = new Date()
    valid_to = new Date()
    discount_type = "" //absolute/percentage
    discount = 0 
    sport: Sport | null = null
}