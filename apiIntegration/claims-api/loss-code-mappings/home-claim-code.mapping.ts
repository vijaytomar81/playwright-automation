import type { ClaimsJsonObject } from "../core/claims.types";

/** Source-derived values; default codes and descriptions are explicitly stored. */
export const homeClaimCodeMapping = {
    defaultLossCauseCode: "AccidentalDamage",
    causes: {
        AccidentalDamage: {
            defaultDescription: "Domestic Animal",
            lossCauseDescriptions: [
                "Domestic Animal",
                "Other",
                "Unknown",
                "Customer's Pet",
                "Third Party's Pet/Animal",
                "Vermin",
                "Insects",
                "From Neighbouring Property",
                "From Policyholder's Property",
                "",
                "Domestic Supply",
                "Lightning / Weather",
                "Public Supply",
                "Iron",
                "Hair Appliance",
                "Kitchen Items",
                "Light Bulb",
                "Sun",
                "Heating Appliance",
                "Bleach",
                "Bodily Fluid",
                "Food",
                "Ink",
                "Nail Varnish",
                "Paint (Matt/Emulsion)",
                "Paint (Gloss)",
                "Drink (Soft/Alcoholic) - Not Tea/Wine",
                "Tea/Coffee",
                "Varnish",
                "Wine",
                "Dropped",
                "Knocked",
                "Fall Of Item",
                "Breakage",
                "Dyeing",
                "Cleaning",
                "Repair",
                "Renovation",
                "Police",
                "Fire Brigade",
                "Ambulance/Paramedic/Doctor",
                "Policyholder",
                "Accidental Damage by Policyholder",
                "Accidental Damage by Third Party",
                "Blockage",
                "Subsidence",
                "Tree Roots",
                "Weight of Vehicle"
            ],
            defaultCircumstanceCode: "DamageCausedbyAnimal",
            circumstances: {
                DamageCausedbyAnimal: {
                    defaultDescription: "Damage Caused by Animal",
                    descriptions: ["Damage Caused by Animal"]
                },
                IngressofWater: {
                    defaultDescription: "Ingress of Water",
                    descriptions: ["Ingress of Water"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                PowerSurge: {
                    defaultDescription: "Power Surge",
                    descriptions: ["Power Surge"]
                },
                Scorching: {
                    defaultDescription: "Scorching",
                    descriptions: ["Scorching"]
                },
                Spillage: {
                    defaultDescription: "Spillage",
                    descriptions: ["Spillage"]
                },
                "Breakages/Dropped/Knocked/FallofItem": {
                    defaultDescription: "Breakages/Dropped/Knocked/Fall of Item",
                    descriptions: ["Breakages/Dropped/Knocked/Fall of Item"]
                },
                "Wear&Tear": {
                    defaultDescription: "Wear & Tear",
                    descriptions: ["Wear & Tear"]
                },
                "Dyeing/Cleaning/Repair/Renovation": {
                    defaultDescription: "Dyeing/Cleaning/Repair/Renovation",
                    descriptions: ["Dyeing/Cleaning/Repair/Renovation"]
                },
                EmergencyAccess: {
                    defaultDescription: "Emergency Access",
                    descriptions: ["Emergency Access"]
                },
                "FailureofUndergroundServices/Cables": {
                    defaultDescription: "Failure of Underground Services/Cables",
                    descriptions: ["Failure of Underground Services/Cables"]
                },
                DamagedWhileMovingHome: {
                    defaultDescription: "Damaged While Moving Home",
                    descriptions: ["Damaged While Moving Home"]
                }
            }
        },
        AccidentalLoss: {
            defaultDescription: "",
            lossCauseDescriptions: [
                "",
                "Accidental Disconnection by Third Party",
                "Deliberate Disconnection by Utility Supplier",
                "Door Left Open",
                "Fuse / Power Trip",
                "Meter Run Out",
                "Other",
                "Unknown",
                "Breakdown",
                "Refrigerant/Gas Escape"
            ],
            defaultCircumstanceCode: "Unknown",
            circumstances: {
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                FromFreezer: {
                    defaultDescription: "From Freezer",
                    descriptions: ["From Freezer"]
                },
                LossWhileMovingHome: {
                    defaultDescription: "Loss While Moving Home",
                    descriptions: ["Loss While Moving Home"]
                },
                Earthquake: {
                    defaultDescription: "Earthquake",
                    descriptions: ["Earthquake"]
                }
            }
        },
        Earthquake: {
            defaultDescription: "Accidental by Policyholder",
            lossCauseDescriptions: ["Accidental by Policyholder"],
            defaultCircumstanceCode: "Boiler",
            circumstances: {
                Boiler: {
                    defaultDescription: "Boiler",
                    descriptions: ["Boiler"]
                }
            }
        },
        EscapeOfOil: {
            defaultDescription: "Accidental by Third Party",
            lossCauseDescriptions: [
                "Accidental by Third Party",
                "From Neighbour",
                "Frozen",
                "Mechanical Breakdown",
                "Other",
                "Unknown",
                "Wear & Tear / Corrosion",
                "Faulty Workmanship/Installation",
                "Accidental by Policyholder"
            ],
            defaultCircumstanceCode: "Boiler",
            circumstances: {
                Boiler: {
                    defaultDescription: "Boiler",
                    descriptions: ["Boiler"]
                },
                Pipe: {
                    defaultDescription: "Pipe/s",
                    descriptions: ["Pipe/s"]
                },
                Tank: {
                    defaultDescription: "Tank",
                    descriptions: ["Tank"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                Bath: {
                    defaultDescription: "Bath",
                    descriptions: ["Bath"]
                }
            }
        },
        EscapeOfWater: {
            defaultDescription: "Accidental by Third Party",
            lossCauseDescriptions: [
                "Accidental by Third Party",
                "Blockage",
                "Failed Sealant",
                "From Neighbour",
                "Taps Overflow",
                "Unknown",
                "Wear & Tear / Corrosion",
                "Faulty Workmanship/Installation",
                "Accidental by Policyholder",
                "Frozen",
                "Mechanical Breakdown",
                "Other",
                "Subsidence",
                "Tree Roots",
                "Weight of Vehicle",
                "Insured Property"
            ],
            defaultCircumstanceCode: "Bath",
            circumstances: {
                Bath: {
                    defaultDescription: "Bath",
                    descriptions: ["Bath"]
                },
                Bidet: {
                    defaultDescription: "Bidet",
                    descriptions: ["Bidet"]
                },
                Boiler: {
                    defaultDescription: "Boiler",
                    descriptions: ["Boiler"]
                },
                Dishwasher: {
                    defaultDescription: "Dishwasher",
                    descriptions: ["Dishwasher"]
                },
                Drains: {
                    defaultDescription: "Drains",
                    descriptions: ["Drains"]
                },
                FishTank: {
                    defaultDescription: "Fish Tank",
                    descriptions: ["Fish Tank"]
                },
                FixedPipe: {
                    defaultDescription: "Fixed Pipe",
                    descriptions: ["Fixed Pipe"]
                },
                "Fridge/Freezer": {
                    defaultDescription: "Fridge / Freezer",
                    descriptions: ["Fridge / Freezer"]
                },
                Guttering: {
                    defaultDescription: "Guttering",
                    descriptions: ["Guttering"]
                },
                KitchenSink: {
                    defaultDescription: "Kitchen Sink",
                    descriptions: ["Kitchen Sink"]
                },
                Radiator: {
                    defaultDescription: "Radiator",
                    descriptions: ["Radiator"]
                },
                Shower: {
                    defaultDescription: "Shower",
                    descriptions: ["Shower"]
                },
                Tank: {
                    defaultDescription: "Tank",
                    descriptions: ["Tank"]
                },
                Toilet: {
                    defaultDescription: "Toilet",
                    descriptions: ["Toilet"]
                },
                WashBasin: {
                    defaultDescription: "Wash Basin",
                    descriptions: ["Wash Basin"]
                },
                WashingMachine: {
                    defaultDescription: "Washing Machine",
                    descriptions: ["Washing Machine"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                "FlammableLiquids/Petrol": {
                    defaultDescription: "Flammable Liquids / Petrol",
                    descriptions: ["Flammable Liquids / Petrol"]
                }
            }
        },
        Explosion: {
            defaultDescription: "Neighbouring Commercial Property",
            lossCauseDescriptions: [
                "Neighbouring Commercial Property",
                "Neighbouring Domestic Property",
                "Other",
                "Power Station",
                "Transport",
                "Unknown",
                "Utility Company Gas Supply",
                "Insured Property",
                "From Neighbour"
            ],
            defaultCircumstanceCode: "FlammableLiquids/Petrol",
            circumstances: {
                "FlammableLiquids/Petrol": {
                    defaultDescription: "Flammable Liquids / Petrol",
                    descriptions: ["Flammable Liquids / Petrol"]
                },
                Gas: {
                    defaultDescription: "Gas",
                    descriptions: ["Gas"]
                },
                Nuclear: {
                    defaultDescription: "Nuclear",
                    descriptions: ["Nuclear"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                Arson: {
                    defaultDescription: "Arson",
                    descriptions: ["Arson"]
                }
            }
        },
        FireSmoke: {
            defaultDescription: "Known Third Party",
            lossCauseDescriptions: [
                "Known Third Party",
                "Riot",
                "Unknown",
                "Unknown Third Party",
                "Blown Embers",
                "From Neighbour",
                "Inappropriate Fuel",
                "Other",
                "Too Close to Combustible Item",
                "Accidental by Non-Resident Family",
                "Accidental by Policyholder / Resident Family",
                "Accidental by Third Party",
                "Chimney Fire",
                "Spitting/Dropped Embers",
                "Accidental by Policyholder",
                "Mechanical Breakdown",
                "Misuse of Appliance",
                "Faulty Workmanship/Installation",
                "Animals (Chewing & Nesting)",
                "Overloading",
                "Wear & Tear / Corrosion",
                "Misuse",
                "Accident",
                "Arson",
                "Lightning / Weather",
                "Controlled",
                "Policyholder's Vehicle",
                "Third Party Vehicle",
                "",
                "From Policy holder",
                "Local Authority"
            ],
            defaultCircumstanceCode: "Arson",
            circumstances: {
                Arson: {
                    defaultDescription: "Arson",
                    descriptions: ["Arson"]
                },
                Bonfire: {
                    defaultDescription: "Bonfire",
                    descriptions: ["Bonfire"]
                },
                BuildingWork: {
                    defaultDescription: "Building Work",
                    descriptions: ["Building Work"]
                },
                Candles: {
                    defaultDescription: "Candles",
                    descriptions: ["Candles"]
                },
                "ChipPan/Cooking": {
                    defaultDescription: "Chip Pan / Cooking",
                    descriptions: ["Chip Pan / Cooking"]
                },
                "Cigarette/Matches&Lighters": {
                    defaultDescription: "Cigarette / Matches & Lighters",
                    descriptions: ["Cigarette / Matches & Lighters"]
                },
                "Coal/LogFire": {
                    defaultDescription: "Coal / Log Fire",
                    descriptions: ["Coal / Log Fire"]
                },
                ElectricalAppliance: {
                    defaultDescription: "Electrical Appliance",
                    descriptions: ["Electrical Appliance"]
                },
                ElectricalWiring: {
                    defaultDescription: "Electrical Wiring",
                    descriptions: ["Electrical Wiring"]
                },
                Fireworks: {
                    defaultDescription: "Fireworks",
                    descriptions: ["Fireworks"]
                },
                HeathFire: {
                    defaultDescription: "Heath Fire",
                    descriptions: ["Heath Fire"]
                },
                VehicleFire: {
                    defaultDescription: "Vehicle Fire",
                    descriptions: ["Vehicle Fire"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                DrainsUnabletoCope: {
                    defaultDescription: "Drains Unable to Cope",
                    descriptions: ["Drains Unable to Cope"]
                }
            }
        },
        Flood: {
            defaultDescription: "Neighbours",
            lossCauseDescriptions: ["Neighbours", "Other", "Policyholder's", "Unknown", ""],
            defaultCircumstanceCode: "DrainsUnabletoCope",
            circumstances: {
                DrainsUnabletoCope: {
                    defaultDescription: "Drains Unable to Cope",
                    descriptions: ["Drains Unable to Cope"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                Sea: {
                    defaultDescription: "Sea",
                    descriptions: ["Sea"]
                },
                "River,CanalorStream": {
                    defaultDescription: "River, Canal or Stream",
                    descriptions: ["River, Canal or Stream"]
                },
                RisingWaterTable: {
                    defaultDescription: "Rising Water Table",
                    descriptions: ["Rising Water Table"]
                },
                "Reservoir,LakeorPond": {
                    defaultDescription: "Reservoir, Lake or Pond",
                    descriptions: ["Reservoir, Lake or Pond"]
                },
                "SurfaceWater-NoDrainage": {
                    defaultDescription: "Surface Water - No Drainage",
                    descriptions: ["Surface Water - No Drainage"]
                }
            }
        },
        Heave: {
            defaultDescription: "Domestic Neighbour Tree",
            lossCauseDescriptions: [
                "Domestic Neighbour Tree",
                "Local Authority Tree",
                "Non Domestic Neighbour Tree",
                "Other/Unknown",
                "Policyholder's Tree",
                "Unknown",
                ""
            ],
            defaultCircumstanceCode: "Trees",
            circumstances: {
                Trees: {
                    defaultDescription: "Trees",
                    descriptions: ["Trees"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                HomeEmergency: {
                    defaultDescription: "Home Emergency",
                    descriptions: ["Home Emergency"]
                }
            }
        },
        "Impact or FallingObject": {
            defaultDescription: "Article Dropped From Aircraft",
            lossCauseDescriptions: [
                "Article Dropped From Aircraft",
                "Firework",
                "Unknown",
                "Other Aerial Device",
                "Policyholder's Tree Felled",
                "Third Party Tree Felled",
                "Third Party's Tree Fell Naturally",
                "Policyholder's Tree Fell Naturally",
                "",
                "Other",
                "Wear & Tear / Corrosion",
                "Faulty Workmanship/Installation",
                "Policyholder's Vehicle",
                "Third Party Vehicle",
                "Train",
                "Birds",
                "Domestic Animal",
                "Non Domestic Animal"
            ],
            defaultCircumstanceCode: "AircraftorOtherAerialDevices",
            circumstances: {
                AircraftorOtherAerialDevices: {
                    defaultDescription: "Aircraft or Other Aerial Devices",
                    descriptions: ["Aircraft or Other Aerial Devices"]
                },
                FallingTreesorBranches: {
                    defaultDescription: "Falling Trees or Branches",
                    descriptions: ["Falling Trees or Branches"]
                },
                NotYetKnown: {
                    defaultDescription: "Not Yet Known",
                    descriptions: ["Not Yet Known"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                TVAerialorSatelliteDish: {
                    defaultDescription: "TV Aerial or Satellite Dish",
                    descriptions: ["TV Aerial or Satellite Dish"]
                },
                VehicleorTrain: {
                    defaultDescription: "Vehicle or Train",
                    descriptions: ["Vehicle or Train"]
                },
                DamageCausedbyAnimal: {
                    defaultDescription: "Damage Caused by Animal",
                    descriptions: ["Damage Caused by Animal"]
                },
                Mining: {
                    defaultDescription: "Mining",
                    descriptions: ["Mining"]
                }
            }
        },
        Landslip: {
            defaultDescription: "",
            lossCauseDescriptions: ["", "Caused by Building Work"],
            defaultCircumstanceCode: "Other",
            circumstances: {
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                "Policyholder'sLand": {
                    defaultDescription: "Policyholder's Land",
                    descriptions: ["Policyholder's Land"]
                },
                ThirdPartyLand: {
                    defaultDescription: "Third Party Land",
                    descriptions: ["Third Party Land"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                EmployersLiability: {
                    defaultDescription: "Employers Liability",
                    descriptions: ["Employers Liability"]
                }
            }
        },
        Liability: {
            defaultDescription: "Caused by Children",
            lossCauseDescriptions: [
                "Caused by Children",
                "Dogs",
                "Escape of Oil",
                "Escape of Water",
                "Fire",
                "Horses",
                "Other",
                "Trips & Slips",
                "Unknown",
                "Pedal Cycle Collision",
                "Caused by Building Work",
                "Trees",
                ""
            ],
            defaultCircumstanceCode: "EmployersLiability",
            circumstances: {
                EmployersLiability: {
                    defaultDescription: "Employers Liability",
                    descriptions: ["Employers Liability"]
                },
                OccupiersLiability: {
                    defaultDescription: "Occupiers Liability",
                    descriptions: ["Occupiers Liability"]
                },
                OwnersLiability: {
                    defaultDescription: "Owners Liability",
                    descriptions: ["Owners Liability"]
                },
                PublicLiability: {
                    defaultDescription: "Public Liability",
                    descriptions: ["Public Liability"]
                },
                ReversedLiability: {
                    defaultDescription: "Reversed Liability",
                    descriptions: ["Reversed Liability"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                CaravanLiability: {
                    defaultDescription: "Caravan Liability",
                    descriptions: ["Caravan Liability"]
                },
                Lightning: {
                    defaultDescription: "Lightning",
                    descriptions: ["Lightning"]
                }
            }
        },
        Lightning: {
            defaultDescription: "",
            lossCauseDescriptions: [""],
            defaultCircumstanceCode: "Other",
            circumstances: {
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                }
            }
        },
        Riot: {
            defaultDescription: "",
            lossCauseDescriptions: [""],
            defaultCircumstanceCode: "RiotFollowingSportingEvent",
            circumstances: {
                RiotFollowingSportingEvent: {
                    defaultDescription: "Riot Following Sporting Event",
                    descriptions: ["Riot Following Sporting Event"]
                },
                "CombinedWind&Rain": {
                    defaultDescription: "Combined Wind & Rain",
                    descriptions: ["Combined Wind & Rain"]
                }
            }
        },
        Storm: {
            defaultDescription: "",
            lossCauseDescriptions: ["", "Neighbouring Drain/Pipes"],
            defaultCircumstanceCode: "HailDamage",
            circumstances: {
                HailDamage: {
                    defaultDescription: "Hail Damage",
                    descriptions: ["Hail Damage"]
                },
                RainDamage: {
                    defaultDescription: "Rain Damage",
                    descriptions: ["Rain Damage"]
                },
                Snow: {
                    defaultDescription: "Snow",
                    descriptions: ["Snow"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                Wind: {
                    defaultDescription: "Wind",
                    descriptions: ["Wind"]
                },
                EscapeofWater: {
                    defaultDescription: "Escape of Water",
                    descriptions: ["Escape of Water"]
                }
            }
        },
        Subsidence: {
            defaultDescription: "Other",
            lossCauseDescriptions: [
                "Other",
                "Policyholder Drain/Pipes",
                "Unknown",
                "Utility Company Drain/Pipe",
                "",
                "In Property Bounds",
                "Outside Property Bounds",
                "Under Property",
                "Domestic Neighbour Tree",
                "Local Authority Tree",
                "Non Domestic Neighbour Tree",
                "Other/Unknown",
                "Policyholder's Tree",
                "No Forced Entry"
            ],
            defaultCircumstanceCode: "EscapeofWater",
            circumstances: {
                EscapeofWater: {
                    defaultDescription: "Escape of Water",
                    descriptions: ["Escape of Water"]
                },
                Mining: {
                    defaultDescription: "Mining",
                    descriptions: ["Mining"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                },
                "Void/SwallowHole": {
                    defaultDescription: "Void/Swallow Hole",
                    descriptions: ["Void/Swallow Hole"]
                },
                Trees: {
                    defaultDescription: "Trees",
                    descriptions: ["Trees"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                TheftFromHome: {
                    defaultDescription: "Theft From Home",
                    descriptions: ["Theft From Home"]
                }
            }
        },
        Theft: {
            defaultDescription: "Theft Forced Entry",
            lossCauseDescriptions: [
                "Theft Forced Entry",
                "Theft By Deception",
                "Damage To Property Caused By Attempted Theft",
                "Unknown",
                "Communal Area",
                "Private",
                "Theft From Person",
                "Theft From Vehicle",
                "Theft From Other Building",
                "Theft From Anywhere Else",
                ""
            ],
            defaultCircumstanceCode: "TheftFromHome",
            circumstances: {
                TheftFromHome: {
                    defaultDescription: "Theft From Home",
                    descriptions: ["Theft From Home"]
                },
                TheftFromGarden: {
                    defaultDescription: "Theft From Garden",
                    descriptions: ["Theft From Garden"]
                },
                TheftAwayFromHome: {
                    defaultDescription: "Theft Away From Home",
                    descriptions: ["Theft Away From Home"]
                },
                "TheftfromCaravan(Only)": {
                    defaultDescription: "Theft from Caravan (Only)",
                    descriptions: ["Theft from Caravan (Only)"]
                },
                "TheftofCaravan(Only)": {
                    defaultDescription: "Theft of Caravan (Only)",
                    descriptions: ["Theft of Caravan (Only)"]
                },
                TheftWhileMovingHome: {
                    defaultDescription: "Theft While Moving Home",
                    descriptions: ["Theft While Moving Home"]
                },
                "Vandalism&MaliciousDamage": {
                    defaultDescription: "Vandalism & Malicious Damage",
                    descriptions: ["Vandalism & Malicious Damage"]
                }
            }
        },
        Vandalism: {
            defaultDescription: "With Forced Entry/Exit",
            lossCauseDescriptions: ["With Forced Entry/Exit", "Without Forced Entry/Exit"],
            defaultCircumstanceCode: "Vandalism&MaliciousDamage",
            circumstances: {
                "Vandalism&MaliciousDamage": {
                    defaultDescription: "Vandalism & Malicious Damage",
                    descriptions: ["Vandalism & Malicious Damage"]
                }
            }
        }
    }
} as const satisfies ClaimsJsonObject;

export type HomeLossCauseCode = keyof typeof homeClaimCodeMapping.causes;
export type HomeLossCircumstanceCode = {
    [
        Cause in HomeLossCauseCode
    ]: keyof (typeof homeClaimCodeMapping.causes)[Cause]["circumstances"];
}[HomeLossCauseCode] &
    string;
