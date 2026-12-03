import type {OrderPickingDetailDto} from "../../types/orderPicking.ts";

type OrderPickingOrderHeaderProps = {
    detail: OrderPickingDetailDto
}

const formatDate = (date: string): string =>
    date.replace("T", " ").slice(0, 16);

export default function OrderPickingOrderHeader({
    detail
}:OrderPickingOrderHeaderProps){
    return(
        <div className="card mb-4">
            <div className="card-header d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="mb-1">
                        Objednavka {detail.orderNumber}
                    </h5>
                    <div className="text-muted">
                        {detail.customerName}
                    </div>
                </div>

                <span className="badge bg-primary">
                    {detail.orderStatusCode}
                </span>
            </div>

            <div className="card-body">
                <div className="row g-3">
                    <div className="col-md-4">
                        <small className="text-muted">Vytvoreno</small>
                        <div>{formatDate(detail.createdAt)}</div>
                    </div>

                    <div className="col-md-4">
                        <small className="text-muted">Zasilka</small>
                        <div>{detail.shipmentNumber}</div>
                    </div>

                    <div className="col-md-4">
                        <small className="text-muted">Stav zasilky</small>
                        <div>{detail.shipmentStatusCode}</div>
                    </div>
                </div>
            </div>
        </div>
    )
}