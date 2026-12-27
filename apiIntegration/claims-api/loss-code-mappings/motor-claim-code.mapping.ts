import type { ClaimsJsonObject } from "../core/claims.types";

/** Source-derived values; default codes and descriptions are explicitly stored. */
export const motorClaimCodeMapping = {
    defaultLossCauseCode: "AttemptedTheftAuto",
    causes: {
        AttemptedTheftAuto: {
            defaultDescription: "Attempted Theft",
            lossCauseDescriptions: ["Attempted Theft"],
            defaultCircumstanceCode: "CarJack",
            circumstances: {
                CarJack: {
                    defaultDescription: "By force or threat of violence",
                    descriptions: ["By force or threat of violence"]
                },
                ForcedEntry: {
                    defaultDescription: "Forced Entry",
                    descriptions: ["Forced Entry"]
                }
            }
        },
        AutoVandalism: {
            defaultDescription: "Vandalism",
            lossCauseDescriptions: ["Vandalism"],
            defaultCircumstanceCode: "",
            circumstances: {}
        },
        FireAttended: {
            defaultDescription: "Fire Attended by Claimant",
            lossCauseDescriptions: ["Fire Attended by Claimant"],
            defaultCircumstanceCode: "Arson",
            circumstances: {
                Arson: {
                    defaultDescription: "Arson",
                    descriptions: ["Arson"]
                },
                Electrical: {
                    defaultDescription: "Electrical",
                    descriptions: ["Electrical"]
                },
                FireSpread: {
                    defaultDescription: "Fire Spread",
                    descriptions: ["Fire Spread"]
                },
                Mechanical: {
                    defaultDescription: "Mechanical",
                    descriptions: ["Mechanical"]
                }
            }
        },
        FireUnattended: {
            defaultDescription: "Fire Unattended by Claimant",
            lossCauseDescriptions: ["Fire Unattended by Claimant"],
            defaultCircumstanceCode: "Arson",
            circumstances: {
                Arson: {
                    defaultDescription: "Arson",
                    descriptions: ["Arson"]
                },
                Electrical: {
                    defaultDescription: "Electrical",
                    descriptions: ["Electrical"]
                },
                FireSpread: {
                    defaultDescription: "Fire Spread",
                    descriptions: ["Fire Spread"]
                },
                Mechanical: {
                    defaultDescription: "Mechanical",
                    descriptions: ["Mechanical"]
                }
            }
        },
        InsuredHitTP: {
            defaultDescription: "Insured Hit TP",
            lossCauseDescriptions: ["Insured Hit TP"],
            defaultCircumstanceCode: "InsHitCycPed",
            circumstances: {
                InsHitCycPed: {
                    defaultDescription: "Cyclist / Pedestrian",
                    descriptions: ["Cyclist / Pedestrian"]
                },
                InsChangedLane: {
                    defaultDescription: "Insured Changed Lane",
                    descriptions: ["Insured Changed Lane"]
                },
                InsHitTPRear: {
                    defaultDescription: "Insured Into Rear",
                    descriptions: ["Insured Into Rear"]
                },
                InsDoorOpenedTP: {
                    defaultDescription: "Insured Opened Door Into Path",
                    descriptions: ["Insured Opened Door Into Path"]
                },
                InsOutParked: {
                    defaultDescription: "Insured Out of Parked Position",
                    descriptions: ["Insured Out of Parked Position"]
                },
                InsOutSideRoad: {
                    defaultDescription: "Insured Out of Side Road",
                    descriptions: ["Insured Out of Side Road"]
                },
                InsOvertakeSlowVeh: {
                    defaultDescription: "Insured Overtaking",
                    descriptions: ["Insured Overtaking"]
                },
                InsOvertakeTPTurnRight: {
                    defaultDescription: "Insured Overtaking TP Turning Right",
                    descriptions: ["Insured Overtaking TP Turning Right"]
                },
                InsRev: {
                    defaultDescription: "Insured Reversing",
                    descriptions: ["Insured Reversing"]
                },
                InsTurnAcrossTP: {
                    defaultDescription: "Insured Turned Across Path of TP",
                    descriptions: ["Insured Turned Across Path of TP"]
                },
                InsHitRoundabout: {
                    defaultDescription: "On Roundabout",
                    descriptions: ["On Roundabout"]
                },
                InsHitTPParked: {
                    defaultDescription: "TP Parked",
                    descriptions: ["TP Parked"]
                },
                InsThruAmber: {
                    defaultDescription: "Went Through Amber Light & Hit TP",
                    descriptions: ["Went Through Amber Light & Hit TP"]
                },
                InsThruRed: {
                    defaultDescription: "Went Through Red Light & Hit TP",
                    descriptions: ["Went Through Red Light & Hit TP"]
                }
            }
        },
        Keys: {
            defaultDescription: "Keys & Locks",
            lossCauseDescriptions: ["Keys & Locks"],
            defaultCircumstanceCode: "AccidentallyDamaged",
            circumstances: {
                AccidentallyDamaged: {
                    defaultDescription: "Accidentally Damaged",
                    descriptions: ["Accidentally Damaged"]
                },
                LostKeys: {
                    defaultDescription: "Lost Keys",
                    descriptions: ["Lost Keys"]
                },
                StolenKeys: {
                    defaultDescription: "Stolen Keys",
                    descriptions: ["Stolen Keys"]
                }
            }
        },
        MechanicalFailure: {
            defaultDescription: "Mechanical Failure",
            lossCauseDescriptions: ["Mechanical Failure"],
            defaultCircumstanceCode: "BrakeFail",
            circumstances: {
                BrakeFail: {
                    defaultDescription: "Brake",
                    descriptions: ["Brake"]
                },
                EngineFailure: {
                    defaultDescription: "Engine",
                    descriptions: ["Engine"]
                },
                HandbrakeFail: {
                    defaultDescription: "Handbrake/Bike stand failure (Parked)",
                    descriptions: ["Handbrake/Bike stand failure (Parked)"]
                },
                Other: {
                    defaultDescription: "Other",
                    descriptions: ["Other"]
                }
            }
        },
        OtherManoeuvre: {
            defaultDescription: "Other Manoeuvre",
            lossCauseDescriptions: ["Other Manoeuvre"],
            defaultCircumstanceCode: "BothOncoming",
            circumstances: {
                BothOncoming: {
                    defaultDescription: "Both Parties Oncoming",
                    descriptions: ["Both Parties Oncoming"]
                },
                BothReversing: {
                    defaultDescription: "Both Parties Reversing",
                    descriptions: ["Both Parties Reversing"]
                },
                DamageRecVeh: {
                    defaultDescription: "Damaged by Recovery Vehicle",
                    descriptions: ["Damaged by Recovery Vehicle"]
                },
                DebrisHitVeh: {
                    defaultDescription: "Debris Hit Insured Vehicle",
                    descriptions: ["Debris Hit Insured Vehicle"]
                },
                InsHitDomAnimal: {
                    defaultDescription: "Hit Animal - Domestic",
                    descriptions: ["Hit Animal - Domestic"]
                },
                InsHitFarmAnimal: {
                    defaultDescription: "Hit Animal - Farm",
                    descriptions: ["Hit Animal - Farm"]
                },
                InsHitWildAnimal: {
                    defaultDescription: "Hit Animal - Wild",
                    descriptions: ["Hit Animal - Wild"]
                },
                InsHitKerb: {
                    defaultDescription: "Hit Kerb",
                    descriptions: ["Hit Kerb"]
                },
                InsHitManhole: {
                    defaultDescription: "Hit Manhole Cover",
                    descriptions: ["Hit Manhole Cover"]
                },
                InsHitOwnProperty: {
                    defaultDescription: "Hit Own Property",
                    descriptions: ["Hit Own Property"]
                },
                InsHitPothole: {
                    defaultDescription: "Hit Pothole",
                    descriptions: ["Hit Pothole"]
                },
                HitBYAnimalDomestic: {
                    defaultDescription: "Hit by Animal - Domestic",
                    descriptions: ["Hit by Animal - Domestic"]
                },
                HitByAnimalFarm: {
                    defaultDescription: "Hit by Animal - Farm",
                    descriptions: ["Hit by Animal - Farm"]
                },
                HitByAnimalWild: {
                    defaultDescription: "Hit by Animal - Wild",
                    descriptions: ["Hit by Animal - Wild"]
                },
                InsHitDeb: {
                    defaultDescription: "Insured Hit Debris",
                    descriptions: ["Insured Hit Debris"]
                },
                InsHitTPProp: {
                    defaultDescription: "Insured Hit TP Property",
                    descriptions: ["Insured Hit TP Property"]
                },
                InsAtFront: {
                    defaultDescription: "Multi Vehicle Shunt - Insured at Front",
                    descriptions: ["Multi Vehicle Shunt - Insured at Front"]
                },
                InsAtRear: {
                    defaultDescription: "Multi Vehicle Shunt - Insured at Rear",
                    descriptions: ["Multi Vehicle Shunt - Insured at Rear"]
                },
                InsInMiddle: {
                    defaultDescription: "Multi Vehicle Shunt - Insured in Middle",
                    descriptions: ["Multi Vehicle Shunt - Insured in Middle"]
                },
                OilSpill: {
                    defaultDescription: "Skidded on Oil Spillage",
                    descriptions: ["Skidded on Oil Spillage"]
                },
                TPHitInsEnter: {
                    defaultDescription: "TP Hit Person Entering Vehicle",
                    descriptions: ["TP Hit Person Entering Vehicle"]
                },
                TPHitInsExit: {
                    defaultDescription: "TP Hit Person Exiting Vehicle",
                    descriptions: ["TP Hit Person Exiting Vehicle"]
                },
                LightsNoWork: {
                    defaultDescription: "Traffic Lights Not Working",
                    descriptions: ["Traffic Lights Not Working"]
                }
            }
        },
        OtherVehicleDamage: {
            defaultDescription: "Other Vehicle Damage",
            lossCauseDescriptions: ["Other Vehicle Damage"],
            defaultCircumstanceCode: "Explosion",
            circumstances: {
                Explosion: {
                    defaultDescription: "Explosion",
                    descriptions: ["Explosion"]
                },
                MaliciousDamage: {
                    defaultDescription: "Malicious Damage",
                    descriptions: ["Malicious Damage"]
                },
                RiotCivil: {
                    defaultDescription: "Riot / Civil Disturbance",
                    descriptions: ["Riot / Civil Disturbance"]
                },
                Suicide: {
                    defaultDescription: "Suicide",
                    descriptions: ["Suicide"]
                },
                Terrorism: {
                    defaultDescription: "Terrorism",
                    descriptions: ["Terrorism"]
                },
                War: {
                    defaultDescription: "War",
                    descriptions: ["War"]
                },
                WrongFuel: {
                    defaultDescription: "Wrong Fuel Input",
                    descriptions: ["Wrong Fuel Input"]
                },
                LackofCharge: {
                    defaultDescription: "Lack of Charge",
                    descriptions: ["Lack of Charge"]
                }
            }
        },
        TheftFromAuto: {
            defaultDescription: "Theft From",
            lossCauseDescriptions: ["Theft From"],
            defaultCircumstanceCode: "",
            circumstances: {}
        },
        TheftOfAuto: {
            defaultDescription: "Theft Of",
            lossCauseDescriptions: ["Theft Of"],
            defaultCircumstanceCode: "Burglary",
            circumstances: {
                Burglary: {
                    defaultDescription: "Burglary",
                    descriptions: ["Burglary"]
                },
                CarJack: {
                    defaultDescription: "By force or threat of violence",
                    descriptions: ["By force or threat of violence"]
                },
                KeysLeftIn: {
                    defaultDescription: "Keys Left in Vehicle",
                    descriptions: ["Keys Left in Vehicle"]
                },
                LostStolenKeys: {
                    defaultDescription: "Lost or Stolen Keys",
                    descriptions: ["Lost or Stolen Keys"]
                },
                ByDeception: {
                    defaultDescription: "Theft by Deception",
                    descriptions: ["Theft by Deception"]
                },
                Unknown: {
                    defaultDescription: "Unknown",
                    descriptions: ["Unknown"]
                },
                Unlocked: {
                    defaultDescription: "Vehicle Unlocked",
                    descriptions: ["Vehicle Unlocked"]
                }
            }
        },
        TPHitInsured: {
            defaultDescription: "TP Hit Insured",
            lossCauseDescriptions: ["TP Hit Insured"],
            defaultCircumstanceCode: "InsHitParked",
            circumstances: {
                InsHitParked: {
                    defaultDescription: "Insured Parked",
                    descriptions: ["Insured Parked"]
                },
                TPHitRoundabout: {
                    defaultDescription: "On Roundabout",
                    descriptions: ["On Roundabout"]
                },
                TPChangedLanes: {
                    defaultDescription: "TP Changed Lane",
                    descriptions: ["TP Changed Lane"]
                },
                TPHitRearIns: {
                    defaultDescription: "TP Into Rear",
                    descriptions: ["TP Into Rear"]
                },
                TPOpenDoorIns: {
                    defaultDescription: "TP Opened Door Into Path",
                    descriptions: ["TP Opened Door Into Path"]
                },
                TPOutOfPark: {
                    defaultDescription: "TP Out of Parked Position",
                    descriptions: ["TP Out of Parked Position"]
                },
                TPOutOfSideRoad: {
                    defaultDescription: "TP Out of Side Road",
                    descriptions: ["TP Out of Side Road"]
                },
                TPOvertakeSlowVeh: {
                    defaultDescription: "TP Overtaking",
                    descriptions: ["TP Overtaking"]
                },
                TPOvertakeInsTurnRight: {
                    defaultDescription: "TP Overtaking Insured Turning Right",
                    descriptions: ["TP Overtaking Insured Turning Right"]
                },
                TPReverse: {
                    defaultDescription: "TP Reversing",
                    descriptions: ["TP Reversing"]
                },
                TPTurnAcrossInsPath: {
                    defaultDescription: "TP Turned Right Across Path of Insured",
                    descriptions: ["TP Turned Right Across Path of Insured"]
                },
                TPThruAmber: {
                    defaultDescription: "Went Through Amber Light & Hit Insured",
                    descriptions: ["Went Through Amber Light & Hit Insured"]
                },
                TPThruRed: {
                    defaultDescription: "Went Through Red Light & Hit Insured",
                    descriptions: ["Went Through Red Light & Hit Insured"]
                }
            }
        },
        Weather: {
            defaultDescription: "Weather",
            lossCauseDescriptions: ["Weather"],
            defaultCircumstanceCode: "EarthquakeAuto",
            circumstances: {
                EarthquakeAuto: {
                    defaultDescription: "Earthquake",
                    descriptions: ["Earthquake"]
                },
                Flood: {
                    defaultDescription: "Flood",
                    descriptions: ["Flood"]
                },
                HailAuto: {
                    defaultDescription: "Hail Storm",
                    descriptions: ["Hail Storm"]
                },
                HurricaneGales: {
                    defaultDescription: "Hurricane/Gale Force Winds",
                    descriptions: ["Hurricane/Gale Force Winds"]
                },
                LightningAuto: {
                    defaultDescription: "Lightning Hit Vehicle",
                    descriptions: ["Lightning Hit Vehicle"]
                },
                Storm: {
                    defaultDescription: "Storm",
                    descriptions: ["Storm"]
                },
                TelegraphPole: {
                    defaultDescription: "Telegraph Pole Fell Onto Vehicle",
                    descriptions: ["Telegraph Pole Fell Onto Vehicle"]
                },
                TilesHitCar: {
                    defaultDescription: "Tiles Fell Onto Vehicle",
                    descriptions: ["Tiles Fell Onto Vehicle"]
                },
                Tornado: {
                    defaultDescription: "Tornado",
                    descriptions: ["Tornado"]
                },
                TreesHitCar: {
                    defaultDescription: "Tree Fell Onto Vehicle",
                    descriptions: ["Tree Fell Onto Vehicle"]
                }
            }
        },
        Windscreen: {
            defaultDescription: "Windscreen",
            lossCauseDescriptions: ["Windscreen"],
            defaultCircumstanceCode: "windscreenrepair",
            circumstances: {
                windscreenrepair: {
                    defaultDescription: "Windscreen Repair",
                    descriptions: ["Windscreen Repair"]
                },
                windscreenreplace: {
                    defaultDescription: "Windscreen Replace",
                    descriptions: ["Windscreen Replace"]
                }
            }
        }
    }
} as const satisfies ClaimsJsonObject;

export type MotorLossCauseCode = keyof typeof motorClaimCodeMapping.causes;
export type MotorLossCircumstanceCode = {
    [
        Cause in MotorLossCauseCode
    ]: keyof (typeof motorClaimCodeMapping.causes)[Cause]["circumstances"];
}[MotorLossCauseCode] &
    string;
