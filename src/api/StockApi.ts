import type {MoveStockItemDto, SplitStockItemDto, StockItem, StockItemDetail} from "../types/stock.ts";
import {apiRequest} from "./ApiClient.ts";
import {downloadPdf} from "./PdfApi.ts";

export const downloadWarehouseItemQrLabel = (warehouseItemId: number, etiNumber: string): Promise<void> =>
    downloadPdf(`/api/admin/pdf-labels/warehouse-items/${warehouseItemId}.pdf`, `label-${etiNumber}.pdf`);

export const getStockItems = async (
    productCode: string = "",
    name: string = "",
    category: string = "",
    productType: string = "",
    etiNumber: string = "",
    warehouseCode: string = "",
    terminal: boolean | null = null
):Promise<StockItem[]> => {
    const params = new URLSearchParams();

    if(productCode) params.append("productCode", productCode);
    if(name) params.append("name", name);
    if(category) params.append("category", category);
    if(productType) params.append("productType", productType);
    if(etiNumber) params.append("etiNumber", etiNumber);
    if(warehouseCode) params.append("warehouseCode", warehouseCode);
    if(terminal !== null) params.append("isTerminal", String(terminal));

    const query = params.toString()
    const endpoint = `/api/admin/products/stock${query ? `?${query}` : ""}`

    return apiRequest<StockItem[]>(endpoint)
}

export const getStockItemDetail = async (
    stockItemId: number
):Promise<StockItemDetail> => {
    return apiRequest<StockItemDetail>(
        `/api/admin/products/stock/${stockItemId}`
    )
}

export const moveWarehouseItem = async (
    data: MoveStockItemDto
):Promise<void> => {
    return apiRequest<void>(
        `/api/admin/products/stock/move`,
        {
            method: "POST",
            body: data
        }
    )
}

export const splitWarehouseItem = async (
    data: SplitStockItemDto
):Promise<StockItem> => {
    return apiRequest<StockItem>(
        `/api/admin/products/stock/split`,
        {
            method: "POST",
            body: data
        }
    )
}
