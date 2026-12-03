import type {ShipmentPallet, ShipmentProcessingMode} from "../../types/shipment.ts";

type Props = {
    pallet: ShipmentPallet | null;
    mode: ShipmentProcessingMode;
    busy: boolean;
    onConfirm: (palletId: number) => void;
}

export default function ShipmentProcessingCurrentPallet({pallet, mode, busy, onConfirm}: Props) {
    const isPacking = mode === "packing";

    if (!pallet) {
        return (
            <div className="alert alert-success" role="status">
                {isPacking
                    ? "Všechny palety v zásilce jsou zabalené."
                    : "Všechny palety v zásilce jsou naložené."}
            </div>
        );
    }

    const location = `${pallet.warehouseCode};${pallet.sectorCode};${pallet.locationCode}`;

    return (
        <div className="card border-primary mb-4">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Aktuální úloha</h5>
            </div>
            <div className="card-body">
                <div className="row g-3 align-items-center">
                    <div className="col-md-4">
                        <small className="text-muted">Lokace palety</small>
                        <div className="fs-5 fw-semibold">{location}</div>
                    </div>
                    <div className="col-md-3">
                        <small className="text-muted">Číslo palety</small>
                        <div className="fs-5 fw-semibold">{pallet.palletNumber}</div>
                    </div>
                    <div className="col-md-2">
                        <small className="text-muted">Stav palety</small>
                        <div>{pallet.palletClosed ? "Uzavřená" : "Neuzavřená"}</div>
                    </div>
                    <div className="col-md-3 d-grid">
                        <button
                            type="button"
                            className={`btn btn-lg ${isPacking ? "btn-primary" : "btn-success"}`}
                            onClick={() => onConfirm(pallet.palletId)}
                            disabled={busy || !pallet.palletClosed}
                        >
                            {busy ? (
                                <><span className="spinner-border spinner-border-sm me-2" />Ukládám…</>
                            ) : isPacking ? "Potvrdit zabalení" : "Potvrdit naložení"}
                        </button>
                    </div>
                </div>
                {!pallet.palletClosed && (
                    <div className="alert alert-warning mt-3 mb-0">
                        Tato paleta není uzavřená a nelze ji zpracovat.
                    </div>
                )}
            </div>
        </div>
    );
}
