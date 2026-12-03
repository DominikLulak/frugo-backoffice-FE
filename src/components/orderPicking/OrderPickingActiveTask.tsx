import type {PickingTaskDto} from "../../types/orderPicking.ts";

type OrderPickingActiveTaskProps = {
    task: PickingTaskDto | null;
    quantity: number | "";
    busy: boolean;
    onQuantityChange: (quantity: number | "") => void;
    onPick: () => void;
}

const formatLocation = (task: PickingTaskDto): string => {
    const coordinates = [
        task.aisle,
        task.rack,
        task.level,
        task.position
    ]
        .filter((value): value is number => value !== null)
        .join(" / ")

    const path =
        `${task.warehouseCode};${task.sectorCode};${task.locationCode}`;

    return coordinates ? `${path} · ${coordinates}` : path;
}

export default function OrderPickingActiveTask({
    task, onPick, onQuantityChange, quantity, busy
}:OrderPickingActiveTaskProps){
    if(!task){
        return null;
    }

    return (
        <div className="card mb-4 border-primary">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Aktualni uloha</h5>
            </div>

            <div className="card-body">
                <div className="row g-3 mb-4">
                    <div className="col-md-8">
                        <small className="text-muted">Lokace</small>
                        <div className="fs-4 fw-semibold">
                            {formatLocation(task)}
                        </div>
                    </div>

                    <div className="col-md-4">
                        <small className="text-muted">ETI baleni</small>
                        <div className="fs-5 fw-semibold">
                            {task.etiNumber}
                        </div>
                    </div>
                </div>

                <div className="border rounded p-3 mb-4">
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                        <div>
                            <div className="text-muted small">Produkt</div>
                            <div className="fs-5 fw-semibold">
                                {task.productName}
                            </div>
                            <div className="text-muted">
                                {task.productCode} · {task.categoryCode}
                            </div>
                        </div>

                        <div className="text-end">
                            <div className="text-muted small">
                                Aktualni mnozstvi na ETI
                            </div>
                            <div className="fs-5 fw-semibold">
                                {task.warehouseItemQuantity} kg
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row align-items-end g-3">
                    <div className="col-md-4">
                        <label
                            htmlFor="pickingQuantity"
                            className="form-label"
                        >
                            Vyskladnit mnozstvi
                        </label>
                        <input
                            id="pickingQuantity"
                            type="number"
                            min={1}
                            max={task.remainingQuantity}
                            step={1}
                            className="form-control form-control-lg"
                            value={quantity}
                            onChange={event => {
                                const value = event.target.value
                                onQuantityChange(
                                    value === "" ? "" : Number(value)
                                )
                            }}
                            disabled={busy}
                        />
                    </div>

                    <div className="col-md-4">
                        <div className="small text-muted">
                            Zbyva vyskladnit
                        </div>
                        <div className="fs-4 fw-semibold">
                            {task.remainingQuantity} kg
                        </div>
                        <div className="small text-muted">
                            V radku celkem {task.allocatedQuantity} kg
                        </div>
                    </div>

                    <div className="col-md-4 d-grid">
                        <button
                            type="button"
                            className="btn btn-success btn-lg"
                            onClick={onPick}
                            disabled={busy}
                        >
                            {busy ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Vyskladnuji
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-box-arrow-down me-2" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}