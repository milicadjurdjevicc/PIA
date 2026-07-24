import { Resource } from "./resource"

export class Trainer{
    name = ""
    specialization = ""
    facility_pib = 0 //pib
    facility_name = ""
    facility_city = ""
    price = 0
    grade = 0
    active = true
    court : Resource | null = null
}