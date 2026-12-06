import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import type {Shipment, ShipmentDetail, ShipmentPallet, ShipmentProcessingMode} from "../../types/shipment.ts";
import {
    confirmShipmentPalletLoaded,
    confirmShipmentPalletPacked,
    claimShipmentProcessing,
    getShipmentProcessingDetail,
    getShipmentsToLoad,
    getShipmentsToPack,
    releaseShipmentProcessingClaim,
    renewShipmentProcessingClaim
} from "../../api/ShipmentsApi.ts";

type BusyAction = "claim" | "pack" | "load" | null;
const TERMINAL_LOCATION = "MAIN;SPEC;SHIP";

const useShipmentProcessing = (mode: ShipmentProcessingMode) => {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [selectedShipmentId, setSelectedShipmentId] = useState<number | null>(null);
    const [detail, setDetail] = useState<ShipmentDetail | null>(null);
    const activeShipmentIdRef = useRef<number | null>(null);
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
            setDetail(await getShipmentProcessingDetail(mode, shipmentId));
        } catch (err) {
            setDetail(null);
            setError(err instanceof Error ? err.message : "Nepodařilo se načíst detail zásilky.");
        } finally {
            setDetailLoading(false);
        }
    }, [mode]);

    useEffect(() => {
        void loadShipments();
    }, [loadShipments]);

    useEffect(() => {
        if (selectedShipmentId !== null && !shipments.some(item => item.id === selectedShipmentId)) {
            const shipmentId = selectedShipmentId;
            if (activeShipmentIdRef.current === shipmentId) {
                activeShipmentIdRef.current = null;
                void releaseShipmentProcessingClaim(mode, shipmentId).catch(() => undefined);
            }
            setSelectedShipmentId(null);
            setDetail(null);
        }
    }, [mode, selectedShipmentId, shipments]);

    const selectShipment = useCallback(async (shipmentId: number) => {
        if (busyAction) return;

        const previousShipmentId = selectedShipmentId;
        setBusyAction("claim");
        setError(null);
        setSuccessMessage(null);
        setSelectedShipmentId(null);
        setDetail(null);
        try {
            if (previousShipmentId !== null && previousShipmentId !== shipmentId) {
                activeShipmentIdRef.current = null;
                await releaseShipmentProcessingClaim(mode, previousShipmentId).catch(() => undefined);
            }

            await claimShipmentProcessing(mode, shipmentId);
            activeShipmentIdRef.current = shipmentId;
            setSelectedShipmentId(shipmentId);
            await loadDetail(shipmentId);
        } catch (err) {
            activeShipmentIdRef.current = null;
            const message = err instanceof Error ? err.message : "Nepodařilo se rezervovat zásilku.";
            await loadShipments();
            setError(message.includes("409")
                ? "Zásilku právě zpracovává jiný pracovník."
                : message
            );
        } finally {
            setBusyAction(null);
        }
    }, [busyAction, loadDetail, loadShipments, mode, selectedShipmentId]);

    useEffect(() => {
        if (selectedShipmentId === null) return;

        const shipmentId = selectedShipmentId;
        let heartbeatInProgress = false;
        const heartbeat = async () => {
            if (heartbeatInProgress) return;
            heartbeatInProgress = true;
            try {
                await renewShipmentProcessingClaim(mode, shipmentId);
            } catch (err) {
                const message = err instanceof Error ? err.message : "";
                if (message.includes("409")) {
                    activeShipmentIdRef.current = null;
                    setSelectedShipmentId(current => current === shipmentId ? null : current);
                    setDetail(null);
                    void loadShipments().finally(() => {
                        setError("Rezervace zásilky vypršela. Zásilku mohl převzít jiný pracovník.");
                    });
                } else {
                    setError("Nepodařilo se obnovit rezervaci zásilky. Zkontrolujte připojení.");
                }
            } finally {
                heartbeatInProgress = false;
            }
        };

        const intervalId = window.setInterval(() => void heartbeat(), 30_000);
        return () => window.clearInterval(intervalId);
    }, [loadShipments, mode, selectedShipmentId]);

    useEffect(() => () => {
        const shipmentId = activeShipmentIdRef.current;
        if (shipmentId !== null) {
            void releaseShipmentProcessingClaim(mode, shipmentId).catch(() => undefined);
        }
    }, [mode]);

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
            if (refreshedShipments !== null) {
                if (refreshedShipments.some(item => item.id === shipmentId)) {
                    await loadDetail(shipmentId);
                } else {
                    activeShipmentIdRef.current = null;
                    await releaseShipmentProcessingClaim(mode, shipmentId).catch(() => undefined);
                    setSelectedShipmentId(null);
                    setDetail(null);
                }
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : "Potvrzení palety se nezdařilo.";
            if (message.includes("409")) {
                activeShipmentIdRef.current = null;
                setSelectedShipmentId(null);
                setDetail(null);
                await loadShipments();
                setError("Rezervace zásilky vypršela. Zásilku mohl převzít jiný pracovník.");
            } else {
                setError(message);
            }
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
