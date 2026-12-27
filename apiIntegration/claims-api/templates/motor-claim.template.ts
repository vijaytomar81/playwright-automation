import type { ClaimsTemplateNode } from "../core/claims.types";

/** Motor request defaults and field-level update metadata. */
export const motorClaimTemplate = {
    claim: {
        assignedUser: {
            displayName: { value: "Athena Test Team" }
        },
        assignedGroup: {
            name: { value: "AD Claims (PA)" }
        },
        claimNumber: { value: "", generated: true },
        claimTotalExpenseCosts: {
            amount: {
                value: 7000,
                derivedFrom: ["claimTotalPayments.amount", "netIncurredTotal.amount"]
            }
        },
        claimTotalPayments: {
            amount: { value: 1000, updateable: true }
        },
        closedOutcome: {
            code: { value: "paymentscomplete" }
        },
        cvWorkbench: {
            investigationOutcome: { value: {} }
        },
        driverFatality: { value: "N" },
        driverInjury: { value: "N" },
        dualInsurance: { value: false },
        fraudScore: { value: "Green" },
        incidentReport: { value: false },
        incidentReportReason: { value: {} },
        insured: {
            person: {
                dateOfBirth: { value: "1969-09-23T00:00:00+00:00" },
                firstName: { value: "Bob" },
                lastName: { value: "Test" }
            }
        },
        insuredVehicleIncident: {
            driver: {
                gender: { value: "U" },
                dateOfBirth: { value: "1969-09-23T00:00:00+00:00", updateable: true },
                firstName: { value: "Bob", updateable: true },
                lastName: { value: "Test", updateable: true },
                primaryAddress: {
                    AddressLine1: { value: "25 HEATHER ROAD" },
                    AddressLine2: { value: null },
                    City: { value: "BOURNEMOUTH" },
                    PostalCode: { value: "BH105EE" }
                }
            }
        },
        lossCause: {
            code: { value: "", updateable: true },
            description: { value: "", updateable: true }
        },
        lossCircumstances: {
            code: { value: "", updateable: true },
            description: { value: "", updateable: true }
        },
        lossDate: { value: "", updateable: true },
        lvFaultRating: { value: "1", updateable: true },
        ncdImpact: { value: "Yes", updateable: true },
        ncdVehicle: {
            vehicle: { value: {} }
        },
        netIncurredTotal: {
            amount: { value: 6000, updateable: true }
        },
        openRecoveryReserves: { value: 0 },
        policy: {
            policyNumber: { value: "" },
            policySource: { value: "athena" },
            selectedVehicle: {
                vehicle: {
                    licensePlate: { value: "SJ68OMF" },
                    make: { value: "AUDI" },
                    model: { value: "A6 SPORT 40 TDI 204 MHEV AUTO," }
                }
            }
        },
        recoveriesAmount: { value: 0 },
        reopenedReason: { value: {} },
        reportedDate: { value: "" },
        state: {
            code: { value: "open", updateable: true }
        },
        tpFatality: { value: "N" },
        tpInjury: { value: "N" },
        updateTime: { value: "", generated: true }
    }
} as const satisfies ClaimsTemplateNode;
