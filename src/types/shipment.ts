export type Shipment = {
    id: number;
    shipmentNumber: string;
    orderNumber: string;
    statusCode: string;
}

export type ShipmentPallet = {
    palletId: number;
    palletNumber: string;
    palletClosed: boolean;
    statusCode: string;
    locationId: number;
    warehouseCode: string;
    sectorCode: string;
    locationCode: string;
}

export type ShipmentDetail = {
    shipmentNumber: string;
    orderNumber: string;
    statusCode: string;
    pallets: ShipmentPallet[];
}

export type ShipmentProcessingMode = "packing" | "loading";
