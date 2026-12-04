export type SidebarItem = {
    label: string;
    path: string;
    permission: string;
}

export type SidebarSection = {
    label: string;
    items: SidebarItem[];
}

export type SidebarGroupBase = {
    id: string;
    label: string;
}

export type SidebarGroup = SidebarGroupBase & (
    | {sections: SidebarSection[]; items?: never}
    | {items: SidebarItem[]; sections?: never}
    )

export const sidebarGroups: SidebarGroup[] = [
    {
        id: "stock",
        label: "Sklad",
        sections:[
            {
                label: "Přehledy",
                items: [
                    {
                        label: "Produkty",
                        path: "/dashboard/products",
                        permission: "PRODUCTS_READ"
                    },
                    {
                        label: "Položky na skladě",
                        path: "/dashboard/stock/items",
                        permission: "STOCKS_READ"
                    },
                    {
                        label: "Palety",
                        path: "/dashboard/pallets",
                        permission: "STOCKS_READ"
                    }
                ]
            },
            {
                label: "Transakce",
                items: [
                    {
                        label: "Přesun položky",
                        path: "/dashboard/stock/items/move",
                        permission: "STOCKS_MOVE"
                    },
                    {
                        label: "Rozdělení položky",
                        path: "/dashboard/stock/items/split",
                        permission: "STOCKS_SPLIT"
                    },
                    {
                        label: "Přesun palety",
                        path: "/dashboard/pallets/move",
                        permission: "STOCKS_MOVE"
                    },
                ]
            }
        ]
    },
    {
        id: "orders",
        label: "Objednavky a zasilky",
        sections: [
            {
                label: "Přehledy",
                items: [
                    {
                        label: "Objednávky",
                        path: "/dashboard/orders",
                        permission: "ORDERS_READ"
                    },
                    {
                        label: "Zásilky",
                        path: "/dashboard/shipments",
                        permission: "SHIPMENTS_READ"
                    }
                ]
            },
            {
                label: "Transakce",
                items: [
                    {
                        label: "Vyskladnění objednávky",
                        path: "/dashboard/orders/pick",
                        permission: "ORDERS_PICK"
                    },
                    {
                        label: "Zabalení zásilky",
                        path: "/dashboard/shipments/packing",
                        permission: "SHIPMENTS_PROCESS"
                    },
                    {
                        label: "Nakládání zásilky",
                        path: "/dashboard/shipments/loading",
                        permission: "SHIPMENTS_PROCESS"
                    },
                ]
            }
        ]
    },
    {
        id: "purchaseOrders",
        label: "Nakupni objednavky",
        sections: [
            {
                label: "Přehledy",
                items: [
                    {
                        label: "Nákupní objednávky",
                        path: "/dashboard/purchaseOrders",
                        permission: "PURCHASE_ORDERS_READ"
                    },
                    {
                        label: "Dodavatelé",
                        path: "/dashboard/suppliers",
                        permission: "SUPPLIERS_READ"
                    }
                ]
            },
            {
                label: "Transakce",
                items: [
                    {
                        label: "Příjem nákupní objednávky",
                        path: "/dashboard/purchaseOrders/receiving",
                        permission: "PURCHASE_ORDERS_MANAGE"
                    }
                ]
            }
        ]
    },
    {
        id: "warehouses",
        label: "Sklady",
        items: [
            {
                label: "Sklady",
                path: "/dashboard/warehouses",
                permission: "WAREHOUSE_READ"
            },
            {
                label: "Sektory",
                path: "/dashboard/warehouses/sector-types",
                permission: "WAREHOUSE_READ"
            }
        ]
    },
    {
        id: "administration",
        label: "Administrace",
        items: [
            {
                label: "Oddeleni",
                path: "/dashboard/departments",
                permission: "DEPARTMENTS_READ"
            },
            {
                label: "Zamestnanci",
                path: "/dashboard/employees",
                permission: "EMPLOYEES_READ"
            },
            {
                label: "Zakaznici",
                path: "/dashboard/customers",
                permission: "CUSTOMERS_READ"
            }
        ]
    },
    {
        id: "permissions",
        label: "Opravneni",
        items: [
            {
                label: "Moduly",
                path: "/dashboard/modules",
                permission: "MODULES_READ"
            },
            {
                label: "Role",
                path: "/dashboard/roles",
                permission: "ROLES_READ"
            },
            {
                label: "Uzivatele",
                path: "/dashboard/users",
                permission: "USERS_READ"
            }
        ]
    },
    {
        id: "events",
        label: "Eventy a pohyby",
        items: [
            {
                label: "Skladove pohyby",
                path: "/dashboard/stockMovements",
                permission: "EVENTS_READ"
            },
            {
                label: "Event Log",
                path: "/dashboard/eventLogs",
                permission: "EVENTS_READ"
            },
            {
                label: "Historie stavů nákupních objednávek",
                path: "/dashboard/purchaseOrderStatusHistories",
                permission: "EVENTS_READ"
            },
            {
                label: "Historie stavů objednávek",
                path: "/dashboard/orderStatusHistories",
                permission: "EVENTS_READ"
            }
        ]
    },
    {
        id: "referenceData",
        label: "Referencni tabulky",
        items: [
            {
                label: "Smeny",
                path: "/dashboard/shifts",
                permission: "REFERENCE_DATA_READ"
            },
            {
                label: "Statusy",
                path: "/dashboard/statuses",
                permission: "REFERENCE_DATA_READ"
            },
            {
                label: "Zeme",
                path: "/dashboard/countries",
                permission: "REFERENCE_DATA_READ"
            },
            {
                label: "Baleni",
                path: "/dashboard/packaging",
                permission: "REFERENCE_DATA_READ"
            },
            {
                label: "Eti Sequence",
                path: "/dashboard/etiSeq",
                permission: "REFERENCE_DATA_READ"
            }
        ]
    }
]
