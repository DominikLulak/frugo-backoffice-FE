import { useState } from "react";

import type {
    PickingPalletDto
} from "../../types/orderPicking.ts";

type OrderPickingPalletsProps = {
    pallets: PickingPalletDto[];
    openPallets: PickingPalletDto[];
    selectedPalletId: number | null;
    selectedPallet: PickingPalletDto | null;
    busy: boolean;
    creating: boolean;
    closing: boolean;
    onSelectPallet: (palletId: number | null) => void;
    onAddPallet: () => void;
    onClosePallet: () => void;
};

export default function OrderPickingPallets({
                                                pallets,
                                                openPallets,
                                                selectedPalletId,
                                                selectedPallet,
                                                busy,
                                                creating,
                                                closing,
                                                onSelectPallet,
                                                onAddPallet,
                                                onClosePallet
                                            }: OrderPickingPalletsProps) {
    const [confirmClose, setConfirmClose] = useState(false);

    const handleClose = () => {
        onClosePallet();
        setConfirmClose(false);
    };

    return (
        <div className="card mb-4">
            <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h5 className="mb-0">Palety objednávky</h5>

                <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={onAddPallet}
                    disabled={busy}
                >
                    {creating ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Vytvářím…
                        </>
                    ) : (
                        <>
                            <i className="bi bi-plus-lg me-2" />
                            Přidat paletu
                        </>
                    )}
                </button>
            </div>

            <div className="card-body">
                {pallets.length === 0 ? (
                    <div className="text-muted">
                        Paleta se vytvoří automaticky při prvním vyskladnění.
                    </div>
                ) : (
                    <>
                        <div className="row align-items-end g-3 mb-3">
                            <div className="col-md-8">
                                <label
                                    htmlFor="pickingPallet"
                                    className="form-label"
                                >
                                    Pracovní paleta
                                </label>

                                <select
                                    id="pickingPallet"
                                    className="form-select"
                                    value={selectedPalletId ?? ""}
                                    onChange={event => {
                                        const value = event.target.value;
                                        onSelectPallet(
                                            value === "" ? null : Number(value)
                                        );
                                    }}
                                    disabled={busy}
                                >
                                    <option value="">
                                        Automaticky vytvořit při vyskladnění
                                    </option>

                                    {openPallets.map(pallet => (
                                        <option
                                            key={pallet.palletId}
                                            value={pallet.palletId}
                                        >
                                            {pallet.palletNumber}
                                            {" · "}
                                            {pallet.items.length} balení
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-4 d-grid">
                                <button
                                    type="button"
                                    className="btn btn-outline-success"
                                    onClick={() => setConfirmClose(true)}
                                    disabled={
                                        !selectedPallet ||
                                        selectedPallet.items.length === 0 ||
                                        busy
                                    }
                                >
                                    Uzavřít vybranou paletu
                                </button>
                            </div>
                        </div>

                        {confirmClose && selectedPallet && (
                            <div
                                className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-3"
                                role="alert"
                            >
                                <span>
                                    Opravdu uzavřít paletu{" "}
                                    <strong>{selectedPallet.palletNumber}</strong>?
                                </span>

                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => setConfirmClose(false)}
                                        disabled={closing}
                                    >
                                        Zrušit
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-success"
                                        onClick={handleClose}
                                        disabled={closing}
                                    >
                                        {closing ? "Uzavírám…" : "Potvrdit uzavření"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {selectedPallet && (
                            <div className="border rounded p-3">
                                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                                    <strong>{selectedPallet.palletNumber}</strong>
                                    <span className="text-muted">
                                        {selectedPallet.locationPath}
                                    </span>
                                </div>

                                {selectedPallet.items.length === 0 ? (
                                    <div className="text-muted">
                                        Na paletě zatím nejsou žádná balení.
                                    </div>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {selectedPallet.items.map(item => (
                                            <li
                                                key={item.warehouseItemId}
                                                className="list-group-item px-0 d-flex justify-content-between gap-3"
                                            >
                                                <span>
                                                    {item.productName}
                                                    <span className="text-muted ms-2">
                                                        {item.etiNumber}
                                                    </span>
                                                </span>
                                                <strong>{item.quantity} ks</strong>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {pallets.length > 0 && (
                <div className="card-footer">
                    <div className="small text-muted mb-2">
                        Palety přiřazené k této objednávce
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        {pallets.map(pallet => (
                            <span
                                key={pallet.palletId}
                                className={
                                    pallet.closed
                                        ? "badge bg-secondary"
                                        : "badge bg-success"
                                }
                            >
                                {pallet.palletNumber}
                                {pallet.closed ? " · uzavřená" : " · otevřená"}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}