import type {Role} from "../../../types/role.ts";
import RoleModal from "../../../components/rbac/roles/RoleModal.tsx";
import useRoleList from "../../../hooks/rbac/roles/page/useRoleList.ts";
import useRoleModal from "../../../hooks/rbac/roles/page/useRoleModal.ts";
import useRoleTableColumns from "../../../hooks/rbac/roles/page/useRoleTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import RoleEditModal from "../../../components/rbac/roles/RoleEditModal.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {RoleFilters} from "../../../hooks/rbac/roles/page/useRoleList.ts";

export default function RolePage(){
    const {
        roles, fetchRoles, loading, loadError
    } = useRoleList()
    const [filters, setFilters] = useState<RoleFilters>({code: "", name: ""});
    const filterFields = createTextFilterFields(filters, {code: "Kód role", name: "Název role"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));

    const roleModals = useRoleModal({
        onSaved: () => fetchRoles(filters)
    })

    const columns = useRoleTableColumns({
        onDetail: roleModals.openDetail,
        onEdit: roleModals.openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam roli"
                showTitle={false}
                actionLabel="Pridat roli"
                onAction={roleModals.openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchRoles(filters)} />

            <FilteredTable<Role> endpoint="/api/admin/roles" onReload={async () => { await fetchRoles(filters) }}
                columns={columns}
                data={roles}
                getRowKey={(role) => role.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam role..."
                emptyMessage="Nebyly nalezeny zadne role"
            />

            {roleModals.selectedRole && (
                <RoleModal
                    role={roleModals.selectedRole}
                    onClose={roleModals.closeDetail}
                    onRefresh={roleModals.refreshSelectedRole}
                />
            )}

            <RoleEditModal
                key={`${roleModals.showEditModal}-${roleModals.editingRole?.id ?? "new"}`}
                show={roleModals.showEditModal}
                role={roleModals.editingRole}
                onClose={roleModals.closeEdit}
                onSaved={() => fetchRoles(filters)}
            />
        </div>
    )
}
