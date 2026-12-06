import type { PickingTaskDto } from "../../types/orderPicking.ts";

type OrderPickingItemsTableProps = {
    tasks: PickingTaskDto[];
    activeOrderItemId: number | null;
};

export default function OrderPickingItemsTable({
                                                   tasks,
                                                   activeOrderItemId
                                               }: OrderPickingItemsTableProps) {
    return (
        <div className="card">
            <div className="card-header">
                <h5 className="mb-0">Všechny řádky objednávky</h5>
            </div>

            {tasks.length === 0 ? (
                <div className="card-body text-muted">
                    Objednávka neobsahuje žádné řádky.
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead>
                        <tr>
                            <th>Produkt</th>
                            <th>Zdrojová lokace</th>
                            <th className="text-end">Objednáno</th>
                            <th className="text-end">Vyskladněno</th>
                            <th className="text-end">Zbývá</th>
                            <th>Stav</th>
                        </tr>
                        </thead>

                        <tbody>
                        {tasks.map(task => {
                            const complete = task.remainingQuantity <= 0;

                            return (
                                <tr
                                    key={task.orderItemId}
                                    className={
                                        task.orderItemId === activeOrderItemId
                                            ? "table-primary"
                                            : ""
                                    }
                                >
                                    <td>
                                        <div className="fw-semibold">
                                            {task.productName}
                                        </div>
                                        <small className="text-muted">
                                            {task.productCode} · {task.etiNumber}
                                        </small>
                                    </td>

                                    <td>
                                        {task.warehouseCode};
                                        {task.sectorCode};
                                        {task.locationCode}
                                    </td>

                                    <td className="text-end">
                                        {task.allocatedQuantity}
                                    </td>

                                    <td className="text-end">
                                        {task.pickedQuantity}
                                    </td>

                                    <td className="text-end">
                                        {task.remainingQuantity}
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                complete
                                                    ? "badge bg-success"
                                                    : "badge bg-warning text-dark"
                                            }
                                        >
                                            {complete ? "Dokončeno" : "Čeká"}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}