import {useState} from "react";

type Props = {
    query: string;
    error: string;
    totalCount: number;
    visibleCount: number;
    example?: string;
    onQueryChange: (query: string) => void;
    onApply: () => void;
    onClear: () => void;
}

export default function TableFilterQuery({
    query, error, totalCount, visibleCount, example,
    onQueryChange, onApply, onClear
}: Props) {
    const [copyMessage, setCopyMessage] = useState("");
    const copyQuery = async () => {
        if (!query.trim()) {
            setCopyMessage("Nejprve vytvořte nebo vložte filtr.");
            return;
        }
        try {
            await navigator.clipboard.writeText(query);
            setCopyMessage("Dotaz byl zkopírován.");
        } catch {
            setCopyMessage("Dotaz se nepodařilo zkopírovat.");
        }
    };

    return (
        <section className="card mb-3 table-filter-query">
            <div className="card-body">
                <label htmlFor="table-filter-query" className="form-label fw-semibold">
                    Filtrační dotaz
                </label>
                <textarea
                    id="table-filter-query"
                    className="form-control font-monospace"
                    rows={2}
                    value={query}
                    onChange={event => {
                        setCopyMessage("");
                        onQueryChange(event.target.value);
                    }}
                    placeholder={example}
                    aria-describedby="table-filter-query-help"
                />
                <div id="table-filter-query-help" className="form-text">
                    Podmínky spojte pomocí <code>AND</code>. Text zadejte do uvozovek,
                    více hodnot operátorem <code>in</code>. Dotaz lze zkopírovat a sdílet.
                </div>
                {error && <div className="text-danger mt-2" role="alert">{error}</div>}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                    <span className="text-muted small">
                        Zobrazeno {visibleCount} na stránce, celkem {totalCount} položek
                    </span>
                    <div className="d-flex align-items-center gap-2">
                        {copyMessage && <span className="text-muted small" role="status">{copyMessage}</span>}
                        <button type="button" className="btn btn-outline-secondary" onClick={() => void copyQuery()}>Kopírovat</button>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => { setCopyMessage(""); onClear(); }}>Vymazat</button>
                        <button type="button" className="btn btn-primary" onClick={onApply}>Použít dotaz</button>
                    </div>
                </div>
            </div>
        </section>
    );
}
