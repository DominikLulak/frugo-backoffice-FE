import {useEffect, useMemo, useState} from "react";
import type {ModuleDetail, Permission, RoleDetail} from "../../../../types/role.ts";
import {getModuleDetail, getModules} from "../../../../api/ModuleApi.ts";
import {updateRolePermissions} from "../../../../api/RoleApi.ts";

export type PermissionGroup = {
    moduleId: number;
    moduleName: string;
    permissions: Permission[];
}

type Props = {
    role: RoleDetail;
    onSaved: () => void | Promise<void>;
    onClose: () => void;
}

export default function useRolePermissionManager({
    role,
    onSaved,
    onClose
}: Props) {
    const [groups, setGroups] = useState<PermissionGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const [selectedIds, setSelectedIds] = useState<Set<number>>(
        () => new Set(role.permissions.map(permission => permission.id))
    );

    const assignedIds = useMemo(
        () => new Set(role.permissions.map(permission => permission.id)),
        [role.permissions]
    );

    useEffect(() => {
        let cancelled = false;

        const loadPermissions = async () => {
            try {
                const modules = await getModules();
                const details: ModuleDetail[] = await Promise.all(
                    modules.map(module => getModuleDetail(module.id))
                );

                if (!cancelled) {
                    setGroups(details.map(module => ({
                        moduleId: module.id,
                        moduleName: module.moduleName,
                        permissions: module.permissions
                    })));
                }
            } catch {
                if (!cancelled) {
                    setLoadError("Nepodařilo se načíst oprávnění.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadPermissions();

        return () => {
            cancelled = true;
        };
    }, []);

    const togglePermission = (permissionId: number) => {
        setSelectedIds(current => {
            const next = new Set(current);

            if (next.has(permissionId)) {
                next.delete(permissionId);
            } else {
                next.add(permissionId);
            }

            return next;
        });
    };

    const toggleGroup = (group: PermissionGroup) => {
        setSelectedIds(current => {
            const next = new Set(current);
            const allSelected = group.permissions.every(
                permission => next.has(permission.id)
            );

            group.permissions.forEach(permission => {
                if (allSelected) {
                    next.delete(permission.id);
                } else {
                    next.add(permission.id);
                }
            });

            return next;
        });
    };

    const addedCount = [...selectedIds].filter(
        id => !assignedIds.has(id)
    ).length;

    const removedCount = [...assignedIds].filter(
        id => !selectedIds.has(id)
    ).length;

    const save = async () => {
        if (saving || (addedCount === 0 && removedCount === 0)) {
            return;
        }

        try {
            setSaving(true);
            setSaveError("");

            await updateRolePermissions(role.id, Array.from(selectedIds));
            await onSaved();
            onClose();
        } catch {
            setSaveError("Nepodařilo se uložit změny oprávnění.");
        } finally {
            setSaving(false);
        }
    };

    return {
        groups,
        loading,
        loadError,
        saving,
        saveError,
        selectedIds,
        assignedIds,
        addedCount,
        removedCount,
        togglePermission,
        toggleGroup,
        save
    };
}
