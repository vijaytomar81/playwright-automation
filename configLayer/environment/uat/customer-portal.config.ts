import type { EndpointMapping } from "../endpoint-registry.types";

export const customerPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://customer-portal-lv-uat-britannia.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://customer-portal-lv-test.athenapaas.com"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership",
            brand: "VW"
        },
        target: {
            url: "https://customer-portal-vw-ferry-test.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership",
            brand: "AUDI"
        },
        target: {
            url: "https://customer-portal-audi-ferry-test.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb/",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership",
            brand: "SKODA"
        },
        target: {
            url: "https://customer-portal-skoda-ferry-test.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership",
            brand: "SEAT"
        },
        target: {
            url: "https://customer-portal-seat-ferry-test.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership",
            brand: "CUPRA"
        },
        target: {
            url: "https://customer-portal-cupra-ferry-test.athenapaas.com/",
            journeys: {
                annualMotor: "/journey/show/product/AnnualMotorInsurance/process/nb",
                driveAway: "/journey/show/product/DriveAwayInsurance/process/nb/"
            }
        }
    }
] satisfies readonly EndpointMapping[]);
