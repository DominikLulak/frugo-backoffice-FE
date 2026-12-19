import type {Permission} from "../../../../types/role.ts";
import type {TableColumn} from "../../../../components/common/Table.tsx";

export default function useRolePermissionTableColumns(): TableColumn<Permission>[] {
    return [
        {
            key: "permissionCode",
            header: "Permission Code",
            render: permission => permission.permissionCode
        },
        {
            key: "permissionName",
            header: "Permission Name",
            render: permission => permission.permissionName
        },
        {
            key: "permissionDescription",
            header: "Permission Description",
            render: permission => permission.permissionDescription
        }
    ];
}
