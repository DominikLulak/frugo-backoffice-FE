import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import type {
    OrderPickingDetailDto,
    PickingOrderItemResultDto,
    PickingOrderListDto,
    PickingTaskDto
} from "../../types/orderPicking.ts";
import {
    closePickingPallet,
    createPickingPallet, finishOrderPicking,
    claimOrderPicking,
    getOrderPickingDetail,
    getReleasedPickingOrders,
    pickOrderItem,
    releaseOrderPickingClaim,
    renewOrderPickingClaim
} from "../../api/OrderPickingApi.ts";

type BusyAction =
    | "pick"
    | "createPallet"
    | "closePallet"
    | "claim"
    | "finish"
    | null;

const useOrderPicking = () => {
    const [orders, setOrders] = useState<PickingOrderListDto[]>([])
    const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
    const [detail, setDetail] = useState<OrderPickingDetailDto | null>(null)
    const activeOrderIdRef = useRef<number | null>(null)

    const [selectedPalletId, setSelectedPalletId] = useState<number | null>(null)
    const [quantity, setQuantity] = useState<number | "">("")

    const [ordersLoading, setOrdersLoading] = useState(false)
    const [detailLoading, setDetailLodaing] = useState(false)
    const [busyAction, setBusyAction] = useState<BusyAction>(null)

    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMeassage] = useState<string | null>(null)

    const loadOrders = useCallback(async () => {
        setOrdersLoading(true)
        setError(null)

        try{
            const result = await getReleasedPickingOrders()
            setOrders(result)

            setSelectedOrderId(current => {
                const isStillAvailable = current !== null && result.some(
                    order => order.orderId === current
                )
                if (!isStillAvailable && activeOrderIdRef.current === current) {
                    activeOrderIdRef.current = null
                }
                return isStillAvailable ? current : null
            })

            setDetail(current =>
                current !== null && result.some(
                        order => order.orderId === current.orderId
                )
                    ? current
                    : null
            )
        }catch (err){
            setError(
                err instanceof Error
                    ? err.message
                    : "Nepodarilo se nacist objednavky k vyskladneni"
            )
        }finally {
            setOrdersLoading(false)
        }
    }, [])

    const handleActionError = useCallback(async (err: unknown, fallback: string) => {
        const message = err instanceof Error ? err.message : fallback;
        if (message.includes("409")) {
            activeOrderIdRef.current = null;
            setSelectedOrderId(null);
            setDetail(null);
            await loadOrders();
            setError("Rezervace objednávky vypršela. Objednávku mohl převzít jiný pracovník.");
            return;
        }
        setError(message);
    }, [loadOrders]);

    const loadDetail = useCallback(async (orderId: number) => {
        setDetailLodaing(true)
        setError(null)

        try {
            const result = await getOrderPickingDetail(orderId)
            setDetail(result)

            setSelectedPalletId(current => {
                const currentPalletIsOpen = result.pallets.some(
                    pallet => pallet.palletId === current && !pallet.closed
                )

                if(currentPalletIsOpen){
                    return current;
                }

                return result.pallets.find(pallet => !pallet.closed)?.palletId
                    ?? null
            });
        }catch (err){
            setDetail(null)
            setError(
                err instanceof Error
                    ? err.message
                    : "Nepodarilo se nacist detail objednavky"
            )
        }finally {
            setDetailLodaing(false)
        }
    }, [])

    useEffect(() => {
        void loadOrders()
    }, [loadOrders]);

    const selectedOrder = useCallback(async (orderId: number) => {
        if (busyAction) return

        const previousOrderId = selectedOrderId
        setBusyAction("claim")
        setError(null)
        setSuccessMeassage(null)
        setSelectedOrderId(null)
        setDetail(null)
        setSelectedPalletId(null)
        setQuantity("")

        try {
            if (previousOrderId !== null && previousOrderId !== orderId) {
                activeOrderIdRef.current = null
                await releaseOrderPickingClaim(previousOrderId).catch(() => undefined)
            }

            await claimOrderPicking(orderId)
            activeOrderIdRef.current = orderId
            setSelectedOrderId(orderId)
            await loadDetail(orderId)
        } catch (err) {
            activeOrderIdRef.current = null
            const message = err instanceof Error ? err.message : "Nepodařilo se rezervovat objednávku."
            await loadOrders()
            setError(message.includes("409")
                ? "Objednávku právě vyskladňuje jiný pracovník."
                : message
            )
        } finally {
            setBusyAction(null)
        }
    }, [busyAction, loadDetail, loadOrders, selectedOrderId])

    useEffect(() => {
        if (selectedOrderId === null) return;

        const orderId = selectedOrderId;
        let heartbeatInProgress = false;
        const heartbeat = async () => {
            if (heartbeatInProgress) return;
            heartbeatInProgress = true;
            try {
                await renewOrderPickingClaim(orderId);
            } catch (err) {
                const message = err instanceof Error ? err.message : "";
                if (message.includes("409")) {
                    activeOrderIdRef.current = null;
                    setSelectedOrderId(current => current === orderId ? null : current);
                    setDetail(current => current?.orderId === orderId ? null : current);
                    void loadOrders().finally(() => {
                        setError("Rezervace objednávky vypršela. Objednávku mohl převzít jiný pracovník.");
                    });
                } else {
                    setError("Nepodařilo se obnovit rezervaci objednávky. Zkontrolujte připojení.");
                }
            } finally {
                heartbeatInProgress = false;
            }
        };

        const intervalId = window.setInterval(() => void heartbeat(), 30_000);
        return () => window.clearInterval(intervalId);
    }, [loadOrders, selectedOrderId]);

    useEffect(() => () => {
        const orderId = activeOrderIdRef.current;
        if (orderId !== null) {
            void releaseOrderPickingClaim(orderId).catch(() => undefined);
        }
    }, []);

    const activeTask: PickingTaskDto | null = useMemo(() => {
        return detail?.tasks.find(task => task.remainingQuantity > 0) ?? null
    }, [detail])

    useEffect(() => {
        setQuantity(activeTask?.remainingQuantity ?? "")
    }, [activeTask?.orderItemId, activeTask?.remainingQuantity]);

    const openPallets = useMemo(() => {
        return detail?.pallets.filter(pallet => !pallet.closed) ?? []
    }, [detail])

    const selectedPallet = useMemo(() => {
        return openPallets.find(
            pallet => pallet.palletId === selectedPalletId
        ) ?? null;
    }, [openPallets, selectedPalletId]);

    const allItemsPicked = useMemo(() => {
        return Boolean(
            detail &&
            detail.tasks.length > 0 &&
            detail.tasks.every(task => task.remainingQuantity <= 0)
        );
    }, [detail]);

    const pickCurrentItem = useCallback(async ():Promise<PickingOrderItemResultDto | null> => {
        if(busyAction || !detail || !activeTask){
            return null
        }

        setError(null)
        setSuccessMeassage(null)

        if(
            quantity === "" ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ){
            setError("Zadejte kladne cele mnozstvi k vyskladneni")
            return null
        }

        if(quantity > activeTask.remainingQuantity){
            setError(
                `Mnozstvi nesmi byt vetsi nez zbyvajici mnozstvi ` +
                `(${activeTask.remainingQuantity}).`
            )
            return null
        }

        setBusyAction("pick")

        try {
            const result = await pickOrderItem(detail.orderId, {
                orderItemId: activeTask.orderItemId,
                quantity,
                palletId: selectedPalletId
            })

            setSelectedPalletId(result.palletId)
            setSuccessMeassage(
                `Vyskladneno ${quantity} kg produktu ${activeTask.productName}`
            )

            await Promise.all([
                loadDetail(detail.orderId),
                loadOrders()
            ])

            return result;
        }catch (err){
            await handleActionError(err, "Při vyskladnění položky nastala chyba.")
            return null
        }finally {
            setBusyAction(null)
        }
    }, [
        activeTask,
        busyAction,
        detail,
        loadDetail,
        loadOrders,
        handleActionError,
        quantity,
        selectedPalletId
    ])

    const addPallet = useCallback(async () => {
        if(busyAction || !detail){
            return
        }

        setError(null)
        setSuccessMeassage(null)
        setBusyAction("createPallet")

        try {
            const pallet = await createPickingPallet(detail.orderId)
            setSelectedPalletId(pallet.palletId)
            setSuccessMeassage(
                `Paleta ${pallet.palletNumber} byla vztvorena`
            )

            await loadDetail(detail.orderId)
        }catch (err){
            await handleActionError(err, "Nepodařilo se vytvořit paletu.")
        }finally {
            setBusyAction(null)
        }
    }, [busyAction, detail, handleActionError, loadDetail])

    const closeSelectedPallet = useCallback(async () => {
        if(
            busyAction ||
            ! detail ||
            selectedPalletId === null
        ){
            return
        }

        setError(null)
        setSuccessMeassage(null)
        setBusyAction("closePallet")

        try {
            const closePallet = await closePickingPallet(
                detail.orderId,
                selectedPalletId
            )

            setSuccessMeassage(
                `Paleta ${closePallet.palletNumber} byla uzavrena`
            )

            await loadDetail(detail.orderId)
        }catch (err){
            await handleActionError(err, "Nepodařilo se uzavřít paletu.")
        }finally {
            setBusyAction(null)
        }
    }, [busyAction, detail, handleActionError, loadDetail, selectedPalletId])

    const finishPicking = useCallback(async () => {
        if(busyAction || !detail || !allItemsPicked){
            return
        }

        setError(null)
        setSuccessMeassage(null)
        setBusyAction("finish")

        try {
            await finishOrderPicking(detail.orderId)
            activeOrderIdRef.current = null

            setSuccessMeassage(
                `Vyskladneni objednavky ${detail.orderNumber} bylo dokonceno`
            )
            setSelectedOrderId(null)
            setDetail(null)
            setSelectedPalletId(null)
            setQuantity("")

            await loadOrders()
        }catch (err){
            await handleActionError(err, "Nepodařilo se dokončit vyskladnění objednávky.")
        }finally {
            setBusyAction(null)
        }
    }, [allItemsPicked, busyAction, detail, handleActionError, loadOrders])

    return {
        orders,
        selectedOrderId,
        detail,

        activeTask,
        quantity,
        setQuantity,

        openPallets,
        selectedPalletId,
        setSelectedPalletId,
        selectedPallet,

        allItemsPicked,

        ordersLoading,
        detailLoading,
        busyAction,
        error,
        successMessage,

        loadOrders,
        selectedOrder,
        pickCurrentItem,
        addPallet,
        closeSelectedPallet,
        finishPicking
    };
}

export default useOrderPicking;
