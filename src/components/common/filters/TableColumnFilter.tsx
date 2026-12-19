export type FilterValueType = "text" | "number" | "date" | "boolean";
export type FilterOperator = "contains" | "notContains" | "startsWith" | "=" | "!=" | ">" | ">=" | "<" | "<=" | "in";
export type FilterCondition = {operator: FilterOperator; value: string};

type Props = {
    field: string;
    label: string;
    type: FilterValueType;
    condition?: FilterCondition;
    onChange: (field: string, condition: FilterCondition | null) => void;
}

const operatorsByType: Record<FilterValueType, FilterOperator[]> = {
    text: ["contains", "notContains", "startsWith", "=", "!=", "in"],
    number: ["=", "!=", ">", ">=", "<", "<=", "in"],
    date: ["=", "!=", ">", ">=", "<", "<=", "in"],
    boolean: ["=", "!=", "in"]
};

const operatorLabels: Record<FilterOperator, string> = {
    contains: "obsahuje", notContains: "neobsahuje", startsWith: "začíná",
    "=": "je", "!=": "není", ">": ">", ">=": "≥", "<": "<", "<=": "≤", in: "seznam"
};

export default function TableColumnFilter({field, label, type, condition, onChange}: Props) {
    const operator = condition?.operator ?? "";
    const isList = operator === "in";
    const update = (nextOperator: FilterOperator, value: string) =>
        onChange(field, {operator: nextOperator, value});

    return (
        <div className="table-column-filter">
            <select className="form-select form-select-sm" aria-label={`Operátor filtru: ${label}`}
                    value={operator} onChange={event => {
                        const selected = event.target.value as FilterOperator | "";
                        if (!selected) onChange(field, null);
                        else update(selected, condition?.value ?? "");
                    }}>
                <option value="">Bez filtru</option>
                {operatorsByType[type].map(value => <option key={value} value={value}>{operatorLabels[value]}</option>)}
            </select>
            {type === "boolean" && !isList ? (
                <select className="form-select form-select-sm" aria-label={`Hodnota filtru: ${label}`}
                        value={condition?.value ?? ""} disabled={!operator}
                        onChange={event => update(operator as FilterOperator, event.target.value)}>
                    <option value="">Vše</option><option value="true">Ano</option><option value="false">Ne</option>
                </select>
            ) : (
                <input className="form-control form-control-sm" aria-label={`Hodnota filtru: ${label}`}
                       type={!isList && type === "number" ? "number" : !isList && type === "date" ? "date" : "search"}
                       value={condition?.value ?? ""} disabled={!operator}
                       placeholder={isList ? "Hodnoty oddělené čárkou" : "Hodnota"}
                       onChange={event => update(operator as FilterOperator, event.target.value)} />
            )}
        </div>
    );
}
