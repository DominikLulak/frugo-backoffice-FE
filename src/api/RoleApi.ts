import type {Role, RoleCreateDto, RoleDetail} from "../types/role.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getRoles = async (filters: {code?: string; name?: string} = {}):Promise<Role[]> => {
    return apiRequest<Role[]>(
        `/api/admin/roles${buildQueryString(filters)}`
    )
}

export const getRoleDetail = async (
    roleId: number
):Promise<RoleDetail> => {
    return apiRequest<RoleDetail>(
        `/api/admin/roles/${roleId}`
    )
}

export const createRole = async (
    data: RoleCreateDto
):Promise<Role> => {
    return apiRequest<Role>(
        `/api/admin/roles`,
        {
            method: "POST",
            body: data
        }
    )
}

export const updateRole = async (
    id: number,
    data: RoleCreateDto
):Promise<Role> => {
    return apiRequest<Role>(
        `/api/admin/roles/${id}`,
        {
            method: "PUT",
            body: data
        }
    )
}

export const updateRolePermissions = async (
    roleId: number,
    permissionIds: number[]
):Promise<void> => {
    return apiRequest<void>(
        `/api/admin/roles/${roleId}/permissions`,
        {
            method: "PUT",
            body: {permissionIds}
        }
    )
}
