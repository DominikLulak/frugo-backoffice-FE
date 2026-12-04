import useOrderPicking from "../../../../hooks/orderPicking/useOrderPicking.ts";
import PageHeader from "../../../../components/common/PageHeader.tsx";
import OrderPickingOrderList from "../../../../components/orderPicking/OrderPickingOrderList.tsx";
import OrderPickingOrderHeader from "../../../../components/orderPicking/OrderPickingOrderHeader.tsx";
import OrderPickingActiveTask from "../../../../components/orderPicking/OrderPickingActiveTask.tsx";
import OrderPickingFinishPanel from "../../../../components/orderPicking/OrderPickingFinishPanel.tsx";
import OrderPickingPallets from "../../../../components/orderPicking/OrderPickingPallets.tsx";
import OrderPickingItemsTable from "../../../../components/orderPicking/OrderPickingItemsTable.tsx";

export default function OrderPickingPage(){
    const picking = useOrderPicking();
    const busy = picking.busyAction !== null;

    return(
        <div className="container-fluid">
            <PageHeader title="Vyskladneni objednavky"/>

            {picking.error && (
                <div className="alert alert-danger" role="alert">
                    {picking.error}
                </div>
            )}

            {picking.successMessage && (
                <div className="alert alert-success" role="status">
                    {picking.successMessage}
                </div>
            )}

            <div className="row g-4">
                <div className="col-xl-4">
                    <OrderPickingOrderList
                        orders={picking.orders}
                        selectedOrderId={picking.selectedOrderId}
                        loading={picking.ordersLoading}
                        disabled={busy}
                        onSelect={orderId => void picking.selectedOrder(orderId)}
                        onRefresh={() => void picking.loadOrders()}
                    />
                </div>

                <div className="col-xl-8">
                    {picking.busyAction === "claim" && !picking.selectedOrderId && (
                        <div className="card">
                            <div className="card-body d-flex align-items-center">
                                <span className="spinner-border spinner-border-sm me-2" />
                                Rezervuji objednávku…
                            </div>
                        </div>
                    )}

                    {!picking.selectedOrderId && picking.busyAction !== "claim" && (
                        <div className="card">
                            <div className="card-body text-muted">
                                Vyberte objednavku ze seznamu
                            </div>
                        </div>
                    )}

                    {picking.selectedOrderId &&
                        picking.detailLoading &&
                        !picking.detail && (
                            <div className="card">
                                <div className="card-body d-flex align-items-center">
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Nacitam detail objednavky
                                </div>
                            </div>
                        )}

                    {picking.detail && (
                        <>
                            <OrderPickingOrderHeader
                                detail={picking.detail}
                            />

                            {picking.activeTask ? (
                                <OrderPickingActiveTask
                                    task={picking.activeTask}
                                    quantity={picking.quantity}
                                    busy={busy}
                                    onQuantityChange={picking.setQuantity}
                                    onPick={() => void picking.pickCurrentItem()}
                                />
                            ) : (
                                <OrderPickingFinishPanel
                                    orderNumber={picking.detail.orderNumber}
                                    busy={picking.busyAction === "finish"}
                                    onFinish={() => void picking.finishPicking()}
                                />
                            )}

                            <OrderPickingPallets
                                pallets={picking.detail.pallets}
                                openPallets={picking.openPallets}
                                selectedPalletId={picking.selectedPalletId}
                                selectedPallet={picking.selectedPallet}
                                busy={busy}
                                creating={picking.busyAction === "createPallet"}
                                closing={picking.busyAction === "closePallet"}
                                onSelectPallet={picking.setSelectedPalletId}
                                onAddPallet={() => void picking.addPallet()}
                                onClosePallet={() => void picking.closeSelectedPallet()}
                            />

                            <OrderPickingItemsTable
                                tasks={picking.detail.tasks}
                                activeOrderItemId={
                                    picking.activeTask?.orderItemId ?? null
                                }
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
