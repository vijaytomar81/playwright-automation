import type { EndpointMapping } from "../endpoint-registry.types";

export const customerPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            url: "https://lv-customer-portal.alnz.co.uk",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb/"
            } as Readonly<Record<string, string>>
        }
    },
    {
        scope: { business: "Allianz", brand: "BRI" },
        target: {
            url: "https://bn-customer-portal.alnz.co.uk",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb/"
            } as Readonly<Record<string, string>>
        }
    },
    {
        scope: { business: "Partnership", brand: "VW" },
        target: {
            url: "https://host.docker.internal:4186/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: { business: "Partnership", brand: "AUDI" },
        target: {
            url: "https://host.docker.internal:4184",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: { business: "Partnership", brand: "SKODA" },
        target: {
            url: "https://host.docker.internal:4188/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: { business: "Partnership", brand: "SEAT" },
        target: {
            url: "https://host.docker.internal:4190/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: { business: "Partnership", brand: "CUPRA" },
        target: {
            url: "https://host.docker.internal:4192/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    }
] satisfies readonly EndpointMapping[]);
