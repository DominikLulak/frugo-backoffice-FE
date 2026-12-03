import type {ShipmentPallet, ShipmentProcessingMode} from "../../types/shipment.ts";

type Props = {
    pallets: ShipmentPallet[];
    activePalletId: number | null;
    mode: ShipmentProcessingMode;
}

const formatStatus = (statusCode: string, mode: ShipmentProcessingMode) => {
    switch (statusCode) {
        case "RELEASED": return "Čeká na zabalení";
        case "FINISHED": return mode === "packing" ? "Zabaleno" : "Čeká na naložení";
        case "COMPLETED": return "Naloženo";
        default: return statusCode;
    }
};

export default function ShipmentProcessingPalletsTable({pallets, activePalletId, mode}: Props) {
    const sortedPallets = [...pallets].sort((a, b) => {
        const aPath = `${a.warehouseCode};${a.sectorCode};${a.locationCode}`;
        const bPath = `${b.warehouseCode};${b.sectorCode};${b.locationCode}`;
        return aPath.localeCompare(bPath) || a.palletNumber.localeCompare(b.palletNumber);
    });

    return (
        <div className="card">
            <div className="card-header">
                <h5 className="mb-0">Palety v zásilce</h5>
            </div>
            {pallets.length === 0 ? (
                <div className="card-body text-muted">Zásilka zatím neobsahuje žádné palety.</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead>
                        <tr>
                            <th>Lokace</th>
                            <th>Paleta</th>
                            <th>Uzavření</th>
                            <th>Stav zpracování</th>
                        </tr>
                        </thead>
                        <tbody>
                        {sortedPallets.map(pallet => {
                            const isPending = pallet.statusCode === (mode === "packing" ? "RELEASED" : "FINISHED");
                            return (
                                <tr
                                    key={pallet.palletId}
                                    className={pallet.palletId === activePalletId ? "table-primary" : ""}
                                >
                                    <td>{pallet.warehouseCode};{pallet.sectorCode};{pallet.locationCode}</td>
                                    <td className="fw-semibold">{pallet.palletNumber}</td>
                                    <td>
                                        <span className={`badge ${pallet.palletClosed ? "bg-success" : "bg-warning text-dark"}`}>
                                            {pallet.palletClosed ? "Uzavřená" : "Neuzavřená"}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${isPending ? "bg-warning text-dark" : "bg-success"}`}>
                                            {formatStatus(pallet.statusCode, mode)}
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
