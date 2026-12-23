import type { MotorClaimRequestBody } from "../core/claims.types";

/** Motor Create Claim baseline from review.txt; six required values are supplied by each test. */
export const motorClaimTemplate: MotorClaimRequestBody = {
    claim: {
        assignedUser: { displayName: "Athena Test Team" },
        assignedGroup: { name: "AD Claims (PA)" },
        claimNumber: "",
        claimTotalExpenseCosts: { amount: 7000 },
        claimTotalPayments: { amount: 1000 },
        closedOutcome: { code: "paymentscomplete" },
        cvWorkbench: { investigationOutcome: {} },
        driverFatality: "N",
        driverInjury: "N",
        dualInsurance: false,
        fraudScore: "Green",
        incidentReport: false,
        incidentReportReason: {},
        insured: {
            person: { dateOfBirth: "1969-09-23T00:00:00+00:00", firstName: "Bob", lastName: "Test" }
        },
        insuredVehicleIncident: {
            driver: {
                gender: "U",
                dateOfBirth: "1969-09-23T00:00:00+00:00",
                firstName: "Bob",
                lastName: "Test",
                primaryAddress: {
                    AddressLine1: "25 HEATHER ROAD",
                    AddressLine2: null,
                    City: "BOURNEMOUTH",
                    PostalCode: "BH105EE"
                }
            }
        },
        lossCause: { code: "", description: "" },
        lossCircumstances: { code: "", description: "" },
        lossDate: "",
        lvFaultRating: "",
        ncdImpact: "Yes",
        ncdVehicle: { vehicle: {} },
        netIncurredTotal: { amount: 6000 },
        openRecoveryReserves: 0,
        policy: {
            policyNumber: "",
            policySource: "athena",
            selectedVehicle: {
                vehicle: {
                    licensePlate: "SJ68OMF",
                    make: "AUDI",
                    model: "A6 SPORT 40 TDI 204 MHEV AUTO,"
                }
            }
        },
        recoveriesAmount: 0,
        reopenedReason: {},
        reportedDate: "",
        state: { code: "open" },
        tpFatality: "N",
        tpInjury: "N",
        updateTime: ""
    }
};
