import { Facility } from "./facility"
import { Sport } from "./sport"

export class Trainer{
    name = ""
    specialization: String[] = [] 
    facility: Facility | null = null
    price = 0
    grade = 0
    active = true
}