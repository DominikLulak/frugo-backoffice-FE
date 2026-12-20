import type {Order} from "../../types/order.ts";
import type {TableColumn} from "../../components/common/Table.tsx";
import DetailButton from "../../components/common/buttons/DetailButton.tsx";
import PdfButton from "../../components/common/buttons/PdfButton.tsx";
import {formatDateTime} from "../../utils/formatDateTime.ts";

type Props = {
    onDetail: (order: Order) => void;
    onDownloadPdf: (order: Order) => Promise<void>;
}

export default function useOrderTableColumns({onDetail, onDownloadPdf}:Props):TableColumn<Order>[]{
    return [
        {
            key: "orderNumber",
            header: "Cislo objednavky",
            render: (order) => order.orderNumber
        },
        {
            key: "customerName",
            header: "Nazev zakaznika",
            render: (order) => order.customerName
        },
        {
            key: "createdAt",
            header: "Datum vytvorerni",
            render: (order) => formatDateTime(order.createdAt)
        },
        {
            key: "statusCode",
            header: "Stav",
            render: (order) => order.statusCode
        },
        {
            key: "actions",
            header: "Akce",
            render: (order) => (
                <div className="d-flex gap-2">
                    <DetailButton
                        onClick={() => onDetail(order)}
                    />
                    <PdfButton onClick={() => onDownloadPdf(order)} />
                </div>
            )
        }
    ]
}
