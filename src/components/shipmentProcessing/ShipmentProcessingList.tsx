import type {Shipment, ShipmentProcessingMode} from "../../types/shipment.ts";

type Props = {
    shipments: Shipment[];
    selectedShipmentId: number | null;
    mode: ShipmentProcessingMode;
    loading: boolean;
    disabled: boolean;
    onSelect: (shipmentId: number) => void;
    onRefresh: () => void;
}

export default function ShipmentProcessingList({
    shipments,
    selectedShipmentId,
    mode,
    loading,
    disabled,
    onSelect,
    onRefresh
}: Props) {
    const title = mode === "packing" ? "Zásilky k zabalení" : "Zásilky k naložení";

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{title}</h5>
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
                {loading && shipments.length === 0 && (
                    <div className="p-3 text-muted">Načítám zásilky…</div>
                )}

                {!loading && shipments.length === 0 && (
                    <div className="p-3 text-muted">
                        {mode === "packing"
                            ? "Žádné zásilky nečekají na zabalení."
                            : "Žádné zásilky nečekají na naložení."}
                    </div>
                )}

                {shipments.map(shipment => {
                    const selected = shipment.id === selectedShipmentId;
                    return (
                        <button
                            key={shipment.id}
                            type="button"
                            className={`list-group-item list-group-item-action${selected ? " active" : ""}`}
                            onClick={() => onSelect(shipment.id)}
                            disabled={disabled}
                        >
                            <div className="d-flex justify-content-between gap-2">
                                <strong>{shipment.shipmentNumber}</strong>
                                <span className={`badge ${selected ? "bg-light text-primary" : "bg-primary"}`}>
                                    {shipment.statusCode}
                                </span>
                            </div>
                            <div className="small mt-1">Objednávka {shipment.orderNumber}</div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
