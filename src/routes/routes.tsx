import {Suspense, type ReactNode} from "react";
import {Route} from "react-router-dom";
import ProtectedRoute from "../components/auth/ProtectedRoute.tsx";
import {
    StockItemsPage,
    ProductsPage,
    OrdersPage,
    PalletPage,
    ShipmentsPage,
    EmployeePage,
    DepartmentPage,
    CustomerPage,
    SupplierPage,
    PurchaseOrderPage,
    WarehousePage,
    SectorTypePage,
    ShiftPage,
    PackagingPage,
    StatusPage,
    CountryPage,
    EtiSequencePage,
    RolePage,
    UserPage,
    ModulePage,
    StockMovementPage,
    EventLogPage,
    PurchaseOrderStatusHistoryPage,
    OrderStatusHistoryPage,
    PurchaseOrderReceivingPage,
    WarehouseItemMovementPage,
    PalletMovementPage,
    StockItemSplitPage,
    OrderPickingPage,
    ShipmentPackingPage,
    ShipmentLoadingPage,
} from "./lazyRouteComponents.tsx";

type AppRoute = {
    path: string;
    element: ReactNode
    permission: string;
}

export const appRoutes: AppRoute[] = [
    {
        path: "stock/items",
        element: <StockItemsPage/>,
        permission: "STOCKS_READ"
    },
    {
        path: "stock/items/move",
        element: <WarehouseItemMovementPage/>,
        permission: "STOCKS_MOVE"
    },
    {
        path: "stock/items/split",
        element: <StockItemSplitPage/>,
        permission: "STOCKS_SPLIT"
    },
    {
        path: "pallets",
        element: <PalletPage/>,
        permission: "STOCKS_READ"
    },
    {
        path: "pallets/move",
        element: <PalletMovementPage/>,
        permission: "STOCKS_MOVE"
    },
    {
        path: "products",
        element: <ProductsPage/>,
        permission: "PRODUCTS_READ"
    },
    {
        path: "orders",
        element: <OrdersPage/>,
        permission: "ORDERS_READ"
    },
    {
        path: "orders/pick",
        element: <OrderPickingPage/>,
        permission: "ORDERS_PICK"
    },
    {
        path: "shipments",
        element: <ShipmentsPage/>,
        permission: "SHIPMENTS_READ"
    },
    {
        path: "shipments/packing",
        element: <ShipmentPackingPage/>,
        permission: "SHIPMENTS_PROCESS"
    },
    {
        path: "shipments/loading",
        element: <ShipmentLoadingPage/>,
        permission: "SHIPMENTS_PROCESS"
    },
    {
        path: "employees",
        element: <EmployeePage/>,
        permission: "EMPLOYEES_READ"
    },
    {
        path: "departments",
        element: <DepartmentPage/>,
        permission: "DEPARTMENTS_READ"
    },
    {
        path: "customers",
        element: <CustomerPage/>,
        permission: "CUSTOMERS_READ"
    },
    {
        path: "suppliers",
        element: <SupplierPage/>,
        permission: "SUPPLIERS_READ"
    },
    {
        path: "purchaseOrders",
        element: <PurchaseOrderPage/>,
        permission: "PURCHASE_ORDERS_READ"
    },
    {
        path: "purchaseOrders/receiving",
        element: <PurchaseOrderReceivingPage/>,
        permission: "PURCHASE_ORDERS_MANAGE"
    },
    {
        path: "warehouses",
        element: <WarehousePage/>,
        permission: "WAREHOUSE_READ"
    },
    {
        path: "warehouses/sector-types",
        element: <SectorTypePage/>,
        permission: "WAREHOUSE_READ"
    },
    {
        path: "packaging",
        element: <PackagingPage/>,
        permission: "REFERENCE_DATA_READ"
    },
    {
        path: "shifts",
        element: <ShiftPage/>,
        permission: "REFERENCE_DATA_READ"
    },
    {
        path: "statuses",
        element: <StatusPage/>,
        permission: "REFERENCE_DATA_READ"
    },
    {
        path: "countries",
        element: <CountryPage/>,
        permission: "REFERENCE_DATA_READ"
    },
    {
        path: "etiSeq",
        element: <EtiSequencePage/>,
        permission: "REFERENCE_DATA_READ"
    },
    {
        path: "roles",
        element: <RolePage/>,
        permission: "ROLES_READ"
    },
    {
        path: "users",
        element: <UserPage/>,
        permission: "USERS_READ"
    },
    {
        path: "modules",
        element: <ModulePage/>,
        permission: "MODULES_READ"
    },
    {
        path: "stockMovements",
        element: <StockMovementPage/>,
        permission: "EVENTS_READ"
    },
    {
        path: "eventLogs",
        element: <EventLogPage/>,
        permission: "EVENTS_READ"
    },
    {
        path: "purchaseOrderStatusHistories",
        element: <PurchaseOrderStatusHistoryPage/>,
        permission: "EVENTS_READ"
    },
    {
        path: "orderStatusHistories",
        element: <OrderStatusHistoryPage/>,
        permission: "EVENTS_READ"
    },
];

export function renderAppRoutes(){
    return appRoutes.map((route) => (
        <Route
            key={route.path}
            path={route.path}
            element={
                <ProtectedRoute permission={route.permission}>
                    <Suspense fallback={<div className="p-4 text-center" role="status">Načítání stránky…</div>}>
                        {route.element}
                    </Suspense>
                </ProtectedRoute>
            }
        />
    ))
}
