import type {Packaging, PackagingCreateDto} from "../types/product.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getPackaging = async (filters: {code?: string; name?: string; description?: string} = {}):Promise<Packaging[]> => {

    return apiRequest<Packaging[]>(
        `/api/admin/warehouses/packaging${buildQueryString(filters)}`
    )
}

export const createPackaging = async (
    data: PackagingCreateDto
):Promise<Packaging> => {
    return apiRequest<Packaging>(
        `/api/admin/warehouses/packaging`,
        {
            method: "POST",
            body: data
        }
    )
}

export const updatePackaging = async (
    id: number,
    data: PackagingCreateDto
):Promise<Packaging> => {
    return apiRequest<Packaging>(
        `/api/admin/warehouses/packaging/${id}`,
        {
            method: "PUT",
            body: data
        }
    )
}
