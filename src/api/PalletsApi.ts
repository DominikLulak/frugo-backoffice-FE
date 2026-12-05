import type {MovePalletDto, Pallet, PalletDetail} from "../types/pallet.ts";
import {apiRequest} from "./ApiClient.ts";
import {downloadPdf} from "./PdfApi.ts";

export const downloadPalletQrLabel = (palletId: number, palletNumber: string): Promise<void> =>
    downloadPdf(`/api/admin/pdf-labels/pallets/${palletId}.pdf`, `label-${palletNumber}.pdf`);

export const getPallets = async (
    palletNumber: string = "",
    locationCode: string = "",
    closed: boolean | null = null
):Promise<Pallet[]> => {
    const params = new URLSearchParams()

    if(palletNumber) params.append("etiNumber", palletNumber)
    if(locationCode) params.append("locationCode", locationCode)
    if(closed !== null) params.append("isClosed", String(closed))

    const query = params.toString()
    const endpoint = `/api/admin/pallets${query ? `?${query}` : ""}`

    return apiRequest<Pallet[]>(endpoint)
}

export const getPalletDetail = async (
    palletId: number
):Promise<PalletDetail> => {
    return apiRequest<PalletDetail>(
        `/api/admin/pallets/${palletId}/items`
    )
}

export const movePallet = async (
    data: MovePalletDto
):Promise<void> => {
    return apiRequest<void>(
        `/api/admin/pallets/move`,
        {
            method: "POST",
            body: data
        }
    )
}
