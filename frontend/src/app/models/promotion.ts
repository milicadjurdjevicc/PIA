import { Facility } from "./facility"
import { Sport } from "./sport"

export class Promotion{
    name = ""
    valid_from = new Date()
    valid_to = new Date()
    discount_type = "" //absolute/percentage
    discount = 0 
    sport = ""
    facility = 0 //pib
    facility_name = ""
}