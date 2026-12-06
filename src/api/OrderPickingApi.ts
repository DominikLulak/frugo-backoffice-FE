import type {
    OrderPickingDetailDto,
    PickingOrderItemRequestDto,
    PickingOrderItemResultDto,
    PickingOrderListDto, PickingPalletDto
} from "../types/orderPicking.ts";
import {apiRequest} from "./ApiClient.ts";

const BASE_ENDPOINT = "/api/admin/order-picking";

export const getReleasedPickingOrders = async (): Promise<PickingOrderListDto[]> => {
    return apiRequest<PickingOrderListDto[]>(BASE_ENDPOINT);
}

export const claimOrderPicking = async (orderId: number): Promise<void> => {
    return apiRequest<void>(`${BASE_ENDPOINT}/${orderId}/claim`, {method: "POST"});
}

export const renewOrderPickingClaim = async (orderId: number): Promise<void> => {
    return apiRequest<void>(`${BASE_ENDPOINT}/${orderId}/claim/heartbeat`, {method: "POST"});
}

export const releaseOrderPickingClaim = async (orderId: number): Promise<void> => {
    return apiRequest<void>(`${BASE_ENDPOINT}/${orderId}/claim`, {method: "DELETE"});
}

export const getOrderPickingDetail = async (orderId: number):Promise<OrderPickingDetailDto> => {
    return apiRequest<OrderPickingDetailDto>(
        `${BASE_ENDPOINT}/${orderId}`
    )
}

export const pickOrderItem = async (
    orderId: number,
    request: PickingOrderItemRequestDto
):Promise<PickingOrderItemResultDto> => {
    return apiRequest<PickingOrderItemResultDto>(
        `${BASE_ENDPOINT}/${orderId}/items`,
        {
            method: "POST",
            body: request
        }
    )
}

export const createPickingPallet = async (
    orderId: number
):Promise<PickingPalletDto> => {
    return apiRequest<PickingPalletDto>(
        `${BASE_ENDPOINT}/${orderId}/pallets`,
        {
            method: "POST"
        }
    )
}

export const closePickingPallet = async (
    orderId: number,
    palletId: number
):Promise<PickingPalletDto> => {
    return apiRequest<PickingPalletDto>(
        `${BASE_ENDPOINT}/${orderId}/pallets/${palletId}/close`,
        {
            method: "PATCH"
        }
    )
}

export const finishOrderPicking = async (
    orderId: number
):Promise<void> => {
    return apiRequest<void>(
        `${BASE_ENDPOINT}/${orderId}/finish`,
        {
            method: "POST"
        }
    )
}
