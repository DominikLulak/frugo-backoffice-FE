import type {Pallet} from "../../../types/pallet.ts";
import PalletModal from "../../../components/pallets/PalletModal.tsx";
import usePalletsList from "../../../hooks/pallets/usePalletsList.ts";
import usePalletFilters from "../../../hooks/pallets/usePalletFilters.ts";
import usePalletsModal from "../../../hooks/pallets/usePalletsModal.ts";
import usePalletsColumns from "../../../hooks/pallets/usePalletsColumns.tsx";
import Filters from "../../../components/common/filters/Filters.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import {downloadPalletQrLabel} from "../../../api/PalletsApi.ts";

export default function PalletPage(){
    const {
        pallets, filters, updateFilters, fetchPallets,
        loading, loadError
    } = usePalletsList()

    const filterFields = usePalletFilters({
        filters,
        updateFilters
    })

    const palletModal = usePalletsModal()

    const handleFilter = async () => {
        await fetchPallets(true, filters)
    }

    const handleDownloadLabel = async (pallet: Pallet) => {
        try {
            await downloadPalletQrLabel(pallet.id, pallet.palletNumber);
        } catch (error) {
            console.error("Pallet label download failed:", error);
            window.alert("Nepodařilo se stáhnout QR štítek palety.");
        }
    }

    const columns = usePalletsColumns({
        onDetail: palletModal.openDetail,
        onDownloadLabel: handleDownloadLabel
    })

    return(
        <div className="container-fluid">

            <Filters
                fields={filterFields}
                onSubmit={handleFilter}
            />

            <FilteredTable<Pallet> endpoint="/api/admin/pallets" onReload={async () => { await handleFilter() }}
                columns={columns}
                data={pallets}
                getRowKey={(pallet) => pallet.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam palety..."
                emptyMessage="Nebly nalazeny zadne palty"
            />

            {palletModal.selectedPallet && (
                <PalletModal
                    pallet={palletModal.selectedPallet}
                    onClose={palletModal.closeDetail}
                />
            )}
        </div>
    )
}
