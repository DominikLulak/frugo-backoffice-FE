import type {ShipmentDetail, ShipmentProcessingMode} from "../../types/shipment.ts";

type Props = {
    detail: ShipmentDetail;
    mode: ShipmentProcessingMode;
}

export default function ShipmentProcessingHeader({detail, mode}: Props) {
    return (
        <div className="card mb-4">
            <div className="card-header d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="mb-1">Zásilka {detail.shipmentNumber}</h5>
                    <div className="text-muted">Objednávka {detail.orderNumber}</div>
                </div>
                <span className="badge bg-primary">{detail.statusCode}</span>
            </div>
            <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between gap-3">
                    <div>
                        <small className="text-muted">Palet v zásilce</small>
                        <div className="fs-5 fw-semibold">{detail.pallets.length}</div>
                    </div>
                    {mode === "loading" && (
                        <div>
                            <small className="text-muted">Cílová lokace při naložení</small>
                            <div className="fs-5 fw-semibold">MAIN;SPEC;SHIP</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
