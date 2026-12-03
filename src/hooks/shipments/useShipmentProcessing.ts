import {useCallback, useEffect, useMemo, useState} from "react";
import type {Shipment, ShipmentDetail, ShipmentPallet, ShipmentProcessingMode} from "../../types/shipment.ts";
import {
    confirmShipmentPalletLoaded,
    confirmShipmentPalletPacked,
    getShipmentDetail,
    getShipmentsToLoad,
    getShipmentsToPack
} from "../../api/ShipmentsApi.ts";

type BusyAction = "pack" | "load" | null;
const TERMINAL_LOCATION = "MAIN;SPEC;SHIP";

const useShipmentProcessing = (mode: ShipmentProcessingMode) => {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [selectedShipmentId, setSelectedShipmentId] = useState<number | null>(null);
    const [detail, setDetail] = useState<ShipmentDetail | null>(null);
    const [listLoading, setListLoading] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [busyAction, setBusyAction] = useState<BusyAction>(null);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const loadShipments = useCallback(async (): Promise<Shipment[] | null> => {
        setListLoading(true);
        setError(null);
        try {
            const result = mode === "packing"
                ? await getShipmentsToPack()
                : await getShipmentsToLoad();
            setShipments(result);
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Nepodařilo se načíst zásilky.");
            return null;
        } finally {
            setListLoading(false);
        }
    }, [mode]);

    const loadDetail = useCallback(async (shipmentId: number) => {
        setDetailLoading(true);
        setError(null);
        try {
            setDetail(await getShipmentDetail(shipmentId));
        } catch (err) {
            setDetail(null);
            setError(err instanceof Error ? err.message : "Nepodařilo se načíst detail zásilky.");
        } finally {
            setDetailLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadShipments();
    }, [loadShipments]);

    useEffect(() => {
        if (selectedShipmentId !== null && !shipments.some(item => item.id === selectedShipmentId)) {
            setSelectedShipmentId(null);
            setDetail(null);
        }
    }, [selectedShipmentId, shipments]);

    const selectShipment = useCallback(async (shipmentId: number) => {
        setSelectedShipmentId(shipmentId);
        setDetail(null);
        setSuccessMessage(null);
        await loadDetail(shipmentId);
    }, [loadDetail]);

    const pendingStatus = mode === "packing" ? "RELEASED" : "FINISHED";
    const activePallet: ShipmentPallet | null = useMemo(() => {
        const pending = detail?.pallets
            .filter(pallet => pallet.statusCode === pendingStatus)
            .sort((a, b) => {
                const aLocation = `${a.warehouseCode};${a.sectorCode};${a.locationCode}`;
                const bLocation = `${b.warehouseCode};${b.sectorCode};${b.locationCode}`;
                return aLocation.localeCompare(bLocation) || a.palletNumber.localeCompare(b.palletNumber);
            });
        return pending?.[0] ?? null;
    }, [detail, pendingStatus]);

    const completePalletAction = useCallback(async (palletId: number) => {
        if (busyAction || selectedShipmentId === null || !detail) return;

        setBusyAction(mode === "packing" ? "pack" : "load");
        setError(null);
        setSuccessMessage(null);
        const shipmentId = selectedShipmentId;
        const pallet = detail.pallets.find(item => item.palletId === palletId);

        try {
            if (mode === "packing") {
                await confirmShipmentPalletPacked(shipmentId, palletId);
                setSuccessMessage(`Paleta ${pallet?.palletNumber ?? ""} byla potvrzena jako zabalená.`);
            } else {
                await confirmShipmentPalletLoaded(shipmentId, palletId);
                setSuccessMessage(`Paleta ${pallet?.palletNumber ?? ""} byla naložena na ${TERMINAL_LOCATION}.`);
            }

            const refreshedShipments = await loadShipments();
            if (refreshedShipments?.some(item => item.id === shipmentId)) {
                await loadDetail(shipmentId);
            } else {
                setSelectedShipmentId(null);
                setDetail(null);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Potvrzení palety se nezdařilo.");
        } finally {
            setBusyAction(null);
        }
    }, [busyAction, detail, loadDetail, loadShipments, mode, selectedShipmentId]);

    return {
        mode,
        shipments,
        selectedShipmentId,
        detail,
        activePallet,
        listLoading,
        detailLoading,
        busyAction,
        error,
        successMessage,
        loadShipments,
        selectShipment,
        completePalletAction
    };
};

export default useShipmentProcessing;
