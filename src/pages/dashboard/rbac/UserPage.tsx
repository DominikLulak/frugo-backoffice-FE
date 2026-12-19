import type {User} from "../../../types/role.ts";
import UserModal from "../../../components/rbac/user/UserModal.tsx";
import useUsersList from "../../../hooks/rbac/users/page/useUsersList.ts";
import useUserModal from "../../../hooks/rbac/users/page/useUserModal.ts";
import useUserTableColumns from "../../../hooks/rbac/users/page/useUserTableColumns.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {UserFilters} from "../../../hooks/rbac/users/page/useUsersList.ts";

export default function UserPage(){
    const { users, fetchUsers, loading, loadError } = useUsersList()
    const [filters, setFilters] = useState<UserFilters>({employeeNumber: "", loginName: "", fullName: "", departmentName: "", jobPositionName: ""});
    const filterFields = createTextFilterFields(filters,
        {employeeNumber: "Číslo zaměstnance", loginName: "Přihlašovací jméno", fullName: "Jméno", departmentName: "Oddělení", jobPositionName: "Pracovní pozice"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const userModals = useUserModal({
        onSaved: () => fetchUsers(filters)
    })

    const columns = useUserTableColumns({
        onDetail: userModals.openDetail
    })

    return(
        <div className="container-fluid">
            <Filters fields={filterFields} onSubmit={() => void fetchUsers(filters)} />
            <FilteredTable<User> endpoint="/api/admin/users" onReload={async () => { await fetchUsers(filters) }}
                columns={columns}
                data={users}
                getRowKey={(user) => user.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam uzivatele..."
                emptyMessage="Nebyli nalezeni zadni uzivatele"
            />

            {userModals.selectedUser && (
                <UserModal
                    user={userModals.selectedUser}
                    onClose={userModals.closeDetail}
                    onRefresh={userModals.refreshSelectedUser}
                />
            )}
        </div>
    )
}
