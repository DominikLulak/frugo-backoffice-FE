import {apiRequest} from "./ApiClient.ts";
import type {ChangePasswordRequest} from "../types/auth.ts";

export const changePassword = async (
    request: ChangePasswordRequest
): Promise<void> => {
    return apiRequest<void>("/api/account/password", {
        method: "PUT",
        body: request
    });
};
