import type { EndpointMapping } from "../endpoint.types";

export const customerPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership",
            brand: "VW"
        },
        target: {
            url: "https://customer-portal-vw-ferry-dev.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: {
            business: "Partnership",
            brand: "AUDI"
        },
        target: {
            url: "https://customer-portal-audi-ferry-dev.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb/",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: {
            business: "Partnership",
            brand: "SKODA"
        },
        target: {
            url: "https://customer-portal-skoda-ferry-dev.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: {
            business: "Partnership",
            brand: "SEAT"
        },
        target: {
            url: "https://customer-portal-seat-ferry-dev.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    {
        scope: {
            business: "Partnership",
            brand: "CUPRA"
        },
        target: {
            url: "https://customer-portal-cupra-ferry-dev.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    }
] satisfies readonly EndpointMapping[]);
