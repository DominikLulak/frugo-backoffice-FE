import { useState } from "react";

type OrderPickingFinishPanelProps = {
    orderNumber: string;
    busy: boolean;
    onFinish: () => void;
};

export default function OrderPickingFinishPanel({
                                                    orderNumber,
                                                    busy,
                                                    onFinish
                                                }: OrderPickingFinishPanelProps) {
    const [confirmFinish, setConfirmFinish] = useState(false);

    return (
        <div className="card mb-4 border-success">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                        <h5 className="text-success mb-1">
                            Všechny řádky jsou vyskladněné
                        </h5>
                        <div className="text-muted">
                            Dokončením objednávky se uzavřou zbývající palety
                            a uvolní zásilka.
                        </div>
                    </div>

                    {!confirmFinish && (
                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={() => setConfirmFinish(true)}
                            disabled={busy}
                        >
                            Dokončit objednávku
                        </button>
                    )}
                </div>

                {confirmFinish && (
                    <div
                        className="alert alert-warning mt-3 mb-0 d-flex justify-content-between align-items-center flex-wrap gap-3"
                        role="alert"
                    >
                        <span>
                            Dokončit vyskladnění objednávky{" "}
                            <strong>{orderNumber}</strong>?
                        </span>

                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setConfirmFinish(false)}
                                disabled={busy}
                            >
                                Zrušit
                            </button>

                            <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={onFinish}
                                disabled={busy}
                            >
                                {busy ? "Dokončuji…" : "Potvrdit dokončení"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}