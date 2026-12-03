import {useCallback, useEffect, useMemo, useState} from "react";
import type {
    OrderPickingDetailDto,
    PickingOrderItemResultDto,
    PickingOrderListDto,
    PickingTaskDto
} from "../../types/orderPicking.ts";
import {
    closePickingPallet,
    createPickingPallet, finishOrderPicking,
    getOrderPickingDetail,
    getReleasedPickingOrders,
    pickOrderItem
} from "../../api/OrderPickingApi.ts";

type BusyAction =
    | "pick"
    | "createPallet"
    | "closePallet"
    | "finish"
    | null;

const useOrderPicking = () => {
    const [orders, setOrders] = useState<PickingOrderListDto[]>([])
    const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
    const [detail, setDetail] = useState<OrderPickingDetailDto | null>(null)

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

            setSelectedOrderId(current =>
                current !== null && result.some(order => order.orderId === current)
                    ? current
                    : null
            )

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
        setSelectedOrderId(orderId)
        setDetail(null)
        setSelectedPalletId(null)
        setQuantity("")
        setSuccessMeassage(null)

        await loadDetail(orderId)
    }, [loadDetail])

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
                loadOrders
            ])

            return result;
        }catch (err){
            setError(
                err instanceof Error
                    ? err.message
                    : "Pri vyskladeni polozky nastala chyba"
            )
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
            setError(
                err instanceof Error
                    ? err.message
                    : "Nepodarilo se vztvorit paletu"
            )
        }finally {
            setBusyAction(null)
        }
    }, [busyAction, detail, loadDetail])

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
            setError(
                err instanceof Error
                    ? err.message
                    : "Nepodarilo se uzavrit paletu"
            )
        }finally {
            setBusyAction(null)
        }
    }, [busyAction, detail, loadDetail, selectedPalletId])

    const finishPicking = useCallback(async () => {
        if(busyAction || !detail || !allItemsPicked){
            return
        }

        setError(null)
        setSuccessMeassage(null)
        setBusyAction("finish")

        try {
            await finishOrderPicking(detail.orderId)

            setSuccessMeassage(
                `Vyskladneni objednavky ${detail.orderNumber} bylo dokonceno`
            )
            setSelectedOrderId(null)
            setDetail(null)
            setSelectedPalletId(null)
            setQuantity("")

            await loadOrders()
        }catch (err){
            setError(
                err instanceof Error
                    ? err.message
                    : "Nepodarilo se dokonci vyskladneni objednavky"
            )
        }finally {
            setBusyAction(null)
        }
    }, [allItemsPicked, busyAction, detail, loadOrders])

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