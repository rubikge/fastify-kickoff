export const sampleCustomerPayloadDeAt = {
  originData: {
    originBranchNumber: "0005",
    originCountry: "DE",
    originChannel: "zenit",
    preferredLanguage: "de-AT",
  },
  payloadData: {
    firstName: "Anna",
    lastName: "Schneider",
    email: "anna.schneider@example.com",
    identities: [
      {
        identityProviderCode: "auth0",
        externalUserId: "auth0|a8f23k29dk",
      },
    ],
    addresses: [
      {
        street: "Hauptstraße",
        houseNumber: "15A",
        additional: "2. Stock",
        zipCode: "10115",
        city: "Berlin",
        countryCode: "DE",
        isDefault: {
          billing: true,
          shipping: true,
        },
        recipient: {
          firstName: "Anna",
          lastName: "Schneider",
          gender: "f",
          title: "Dr.",
        },
      },
    ],
    title: "Dr.",
    gender: "f",
    birthDate: "1990-05-14",
    phone: "+491701234567",
  },
} as const;

export const sampleOmnichannelAccountEvent = {
  customer_ids: {
    ZenitCustomerId: "ZEN-123456",
    KlsCustomerId: "KLS-998877",
    idp_id: "auth0|a8f23k29dk",
    ScayleCustomerId: "445566",
    email_id: "anna.schneider@example.com",
  },
  properties: {
    status: "opened",
    channel: "online",
    source: "zenit",
    scayle_customer_id: "445566",
    AssignedBranch: "0005",
    email: "anna.schneider@example.com",
    phone: "+491701234567",
    gender: "f",
    firstName: "Anna",
    lastName: "Schneider",
    street: "Hauptstraße 15A",
    zipCode: "10115",
    city: "Berlin",
    countryCode: "DE",
    dateOfBirth: "1990-05-14",
    language: "de-AT",
  },
  timestamp: "2026-03-10T14:00:00.000Z",
  event_type: "omnichannel_account",
} as const;

export const sampleCustomerPayloadDeDe = {
  originData: {
    originBranchNumber: "0005",
    originCountry: "DE",
    originChannel: "zenit",
    preferredLanguage: "de-DE",
  },
  payloadData: {
    firstName: "Anna",
    lastName: "Schneider",
    email: "anna.schneider@example.com",
    identities: [
      {
        identityProviderCode: "auth0",
        externalUserId: "auth0|a8f23k29dk",
      },
    ],
    addresses: [
      {
        street: "Neue Straße",
        houseNumber: "8",
        additional: "",
        zipCode: "10117",
        city: "Berlin",
        countryCode: "DE",
        isDefault: {
          billing: true,
          shipping: true,
        },
        recipient: {
          firstName: "Anna",
          lastName: "Schneider",
          gender: "f",
          title: "Dr.",
        },
      },
    ],
    title: "Dr.",
    gender: "f",
    birthDate: "1990-05-14",
    phone: "+491709999999",
  },
} as const;

export type SampleCustomerPayloadDeAt = typeof sampleCustomerPayloadDeAt;
export type SampleOmnichannelAccountEvent = typeof sampleOmnichannelAccountEvent;
export type SampleCustomerPayloadDeDe = typeof sampleCustomerPayloadDeDe;
