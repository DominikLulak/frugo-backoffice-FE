import type {Country, CountryCreateDto} from "../types/referenceData.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getCountries = async (filters: {code?: string; name?: string} = {}): Promise<Country[]> => {

    return apiRequest<Country[]>(
        `/api/admin/countries${buildQueryString(filters)}`
    )
}

export const createCountry = async (
    data: CountryCreateDto
):Promise<Country> => {
    return apiRequest<Country>(
        `/api/admin/countries`,
        {
            method: "POST",
            body: data
        }
    )
}

export const updateCountry = async (
    id: number,
    data: CountryCreateDto
):Promise<Country> => {
    return apiRequest<Country>(
        `/api/admin/countries/${id}`,
        {
            method: "PUT",
            body: data
        }
    )
}
