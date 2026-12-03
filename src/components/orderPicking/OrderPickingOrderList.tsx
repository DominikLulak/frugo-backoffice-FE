import type {PickingOrderListDto} from "../../types/orderPicking.ts";

type OrderPickingOrderListProps = {
    orders: PickingOrderListDto[];
    selectedOrderId: number | null;
    loading: boolean;
    disabled: boolean;
    onSelect: (orderId: number) => void;
    onRefresh: () => void;
}

const formatDate = (date: string):string =>
    date.replace("T", " ").slice(0, 16);

export default function OrderPickingOrderList({
    orders, selectedOrderId, loading, disabled, onSelect, onRefresh
}:OrderPickingOrderListProps){
    return(
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Objednavky k vyskladeni</h5>

                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={onRefresh}
                    disabled={loading || disabled}
                    title="Obnovit seznam"
                >
                    <i className="bi bi-arrow-clockwise" />
                </button>
            </div>

            <div className="list-group list-group-flush">
                {loading && orders.length === 0 && (
                    <div className="p-3 text-muted">
                        Nacitam objednavky...
                    </div>
                )}

                {!loading && orders.length === 0 && (
                    <div className="p-3 text-muted">
                        Zadne objednavky necekaji na vyskladneni
                    </div>
                )}

                {orders.map(order => {
                    const selected = order.orderId === selectedOrderId;

                    return(
                        <button
                            key={order.orderId}
                            type="button"
                            className={
                                "list-group-item list-group-item-action" +
                                (selected ? "active" : "")
                            }
                            onClick={() => onSelect(order.orderId)}
                            disabled={disabled}
                        >
                            <div className="d-flex justify-content-between gap-2">
                                <strong>{order.orderNumber}</strong>
                                <span className="badge bg-primary">
                                    {order.remainingLineCount} radku
                                </span>
                            </div>

                            <div className="small mt-1">
                                {order.customerName}
                            </div>

                            <div className="small opacity-75">
                                {formatDate(order.createdAt)}
                                {" · "}
                                Zbyva {order.totalRemainingQuantity} kg
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}