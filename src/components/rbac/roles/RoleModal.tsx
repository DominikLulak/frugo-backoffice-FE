import type {Permission, RoleDetail, User} from "../../../types/role.ts";
import useRolePermissionTableColumns from "../../../hooks/rbac/roles/page/useRolePermissionTableColumns.tsx";
import useRoleUserColumns from "../../../hooks/rbac/roles/page/useRoleUserColumns.ts";
import BaseModal from "../../common/modal/BaseModal.tsx";
import Table from "../../common/Table.tsx";
import {useState} from "react";
import RoleManagePermissionsModal from "./RoleManagePermissionsModal.tsx";

type Props = {
    role: RoleDetail;
    onClose: () => void;
    onRefresh: () => void | Promise<void>;
}

export default function RoleModal({
    role,
    onClose,
    onRefresh
}: Props) {
    const [showManagePermissions, setShowManagePermissions] =
        useState(false);

    const permissionColumns = useRolePermissionTableColumns();
    const userColumns = useRoleUserColumns();

    return (
        <BaseModal
            title={`Detail role ${role.name}`}
            onClose={onClose}
        >
            <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">Permissions</h6>

                {role.code !== "GOD" && (
                    <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => setShowManagePermissions(true)}
                    >
                        Spravovat oprávnění
                    </button>
                )}
            </div>

            <Table<Permission>
                columns={permissionColumns}
                data={role.permissions}
                getRowKey={permission => permission.id}
                className="table-sm"
                emptyMessage={role.code === "GOD" ? "--" : "No permissions"}
            />

            <Table<User>
                columns={userColumns}
                data={role.users}
                getRowKey={user => user.id}
                className="table-sm"
                emptyMessage="No users"
            />

            {showManagePermissions && (
                <RoleManagePermissionsModal
                    role={role}
                    onClose={() => setShowManagePermissions(false)}
                    onSaved={onRefresh}
                />
            )}
        </BaseModal>
    );
}
