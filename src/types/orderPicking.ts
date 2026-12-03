export type  PickingOrderListDto = {
    orderId: number;
    orderNumber: string;
    customerName: string;
    createdAt: string;
    remainingLineCount: number;
    totalRemainingQuantity: number;
}

export type PickingTaskDto = {
    orderItemId: number;
    warehouseItemId: number;
    etiNumber: string;
    warehouseItemQuantity: number;
    productId: number;
    productCode: string;
    productName: string;
    categoryCode: string;

    warehouseCode: string;
    sectorCode: string;
    locationCode: string;
    aisle: number | null;
    rack: number | null;
    level: number | null;
    position: number | null;

    allocatedQuantity: number;
    pickedQuantity: number;
    remainingQuantity: number;
    quantityPerPackage: number;
}

export type PickingPalletItemDto = {
    warehouseItemId: number;
    etiNumber: string;
    productCode: string;
    productName: string;
    quantity: number;
}

export type PickingPalletDto = {
    palletId: number;
    palletNumber: string;
    closed: boolean;
    locationPath: string;
    items: PickingPalletItemDto[];
}

export type OrderPickingDetailDto = {
    orderId: number;
    orderNumber: string;
    customerName: string;
    createdAt: string;
    orderStatusCode: string;

    shipmentId: number;
    shipmentNumber: string;
    shipmentStatusCode: string;

    tasks: PickingTaskDto[];
    pallets: PickingPalletDto[];
}

export type PickingOrderItemRequestDto = {
    orderItemId: number;
    quantity: number;
    palletId: number | null;
}

export type PickingOrderItemResultDto = {
    orderId: number;
    orderItemId: number;
    pickedQuantity: number;
    remainingQuantity: number;
    palletId: number;
    palletNumber: string;
    pickedWarehouseItemId: number;
    pickedEtiNumber: string;
    allItemsPicked: boolean;
}