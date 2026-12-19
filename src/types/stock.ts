export type StockItem = {
    id: number;
    categoryCode: string;
    productType: string;
    productName: string;
    productCode: string;
    palletNumber: string | null;
    etiNumber: string;
    quantity: number;
    allocatedQuantity: number;
    availableQuantity: number;
    expirationDate: string;
    warehouseCode: string;
    locationCode: string;
    terminal: boolean;
};

export type StockItemSearchPage = {
    content: StockItem[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

export type StockItemDetail = {
    id: number;

    categoryCode: string;
    productType: string;
    productName: string;
    productCode: string;

    palletNumber: string | null;
    etiNumber: string;

    packagingType: string;
    quantityPerPackage: number;

    subpackageType: string | null;
    quantityPerSubpackage: number | null;

    quantity: number;
    allocatedQuantity: number;
    availableQuantity: number;

    countryOfOrigin: string;

    receivedAt: string;
    expirationDate: string;

    warehouseCode: string;
    locationCode: string;
    terminal: boolean;
};

export type MoveStockItemDto = {
    eti: string;
    targetLocationCode: string;
}

export type SplitStockItemDto = {
    eti: string;
    quantity: number;
}
