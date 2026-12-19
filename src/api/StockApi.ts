import type {MoveStockItemDto, SplitStockItemDto, StockItem, StockItemDetail, StockItemSearchPage} from "../types/stock.ts";
import {apiRequest} from "./ApiClient.ts";
import {downloadPdf} from "./PdfApi.ts";

export const downloadWarehouseItemQrLabel = (warehouseItemId: number, etiNumber: string): Promise<void> =>
    downloadPdf(`/api/admin/pdf-labels/warehouse-items/${warehouseItemId}.pdf`, `label-${etiNumber}.pdf`);

export const searchStockItems = async (
    query: string,
    page: number = 0,
    size: number = 50
): Promise<StockItemSearchPage> => apiRequest<StockItemSearchPage>(
    "/api/admin/products/stock/search",
    {method: "POST", body: {query, page, size}}
)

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
