import PageHeader from "../../../../components/common/PageHeader.tsx";
import ShipmentProcessingCurrentPallet from "../../../../components/shipmentProcessing/ShipmentProcessingCurrentPallet.tsx";
import ShipmentProcessingHeader from "../../../../components/shipmentProcessing/ShipmentProcessingHeader.tsx";
import ShipmentProcessingList from "../../../../components/shipmentProcessing/ShipmentProcessingList.tsx";
import ShipmentProcessingPalletsTable from "../../../../components/shipmentProcessing/ShipmentProcessingPalletsTable.tsx";
import useShipmentProcessing from "../../../../hooks/shipments/useShipmentProcessing.ts";
import type {ShipmentProcessingMode} from "../../../../types/shipment.ts";

type Props = {
    mode: ShipmentProcessingMode;
}

export default function ShipmentProcessingPage({mode}: Props) {
    const processing = useShipmentProcessing(mode);
    const busy = processing.busyAction !== null;
    const title = mode === "packing" ? "Zabalení zásilek" : "Nakládání zásilek";

    return (
        <div className="container-fluid">
            <PageHeader title={title} />

            {processing.error && (
                <div className="alert alert-danger" role="alert">{processing.error}</div>
            )}
            {processing.successMessage && (
                <div className="alert alert-success" role="status">{processing.successMessage}</div>
            )}

            <div className="row g-4">
                <div className="col-xl-4">
                    <ShipmentProcessingList
                        shipments={processing.shipments}
                        selectedShipmentId={processing.selectedShipmentId}
                        mode={mode}
                        loading={processing.listLoading}
                        disabled={busy}
                        onSelect={shipmentId => void processing.selectShipment(shipmentId)}
                        onRefresh={() => void processing.loadShipments()}
                    />
                </div>

                <div className="col-xl-8">
                    {processing.busyAction === "claim" && processing.selectedShipmentId === null && (
                        <div className="card">
                            <div className="card-body d-flex align-items-center">
                                <span className="spinner-border spinner-border-sm me-2" />
                                Rezervuji zásilku…
                            </div>
                        </div>
                    )}

                    {processing.selectedShipmentId === null && processing.busyAction !== "claim" && (
                        <div className="card">
                            <div className="card-body text-muted">Vyberte zásilku ze seznamu.</div>
                        </div>
                    )}

                    {processing.selectedShipmentId !== null && processing.detailLoading && !processing.detail && (
                        <div className="card">
                            <div className="card-body d-flex align-items-center">
                                <span className="spinner-border spinner-border-sm me-2" />
                                Načítám detail zásilky…
                            </div>
                        </div>
                    )}

                    {processing.detail && (
                        <>
                            <ShipmentProcessingHeader detail={processing.detail} mode={mode} />
                            <ShipmentProcessingCurrentPallet
                                pallet={processing.activePallet}
                                mode={mode}
                                busy={busy}
                                onConfirm={palletId => void processing.completePalletAction(palletId)}
                            />
                            <ShipmentProcessingPalletsTable
                                pallets={processing.detail.pallets}
                                activePalletId={processing.activePallet?.palletId ?? null}
                                mode={mode}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
