import {useReducer} from "react";
import {
    parseStockItemFilterQuery,
    serializeStockItemFilters,
    type StockItemFilterCondition,
    type StockItemFilterField,
    type StockItemFilters
} from "../../utils/stockItemFilters.ts";

type State = {
    filters: StockItemFilters;
    query: string;
}

type Action =
    | {
        type: "set-column-filter";
        field: StockItemFilterField;
        condition: StockItemFilterCondition | null;
    }
    | {type: "edit-query"; query: string}
    | {type: "apply-query"; query: string; filters?: StockItemFilters}
    | {type: "clear"}

const initialState: State = {
    filters: {},
    query: ""
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "set-column-filter": {
            const filters = {...state.filters};

            if (!action.condition) {
                delete filters[action.field];
            } else {
                filters[action.field] = action.condition;
            }

            return {
                filters,
                query: serializeStockItemFilters(filters)
            };
        }
        case "edit-query":
            return {...state, query: action.query};
        case "apply-query":
            return {
                filters: action.filters ?? state.filters,
                query: action.query
            };
        case "clear":
            return initialState;
        default:
            return state;
    }
}

export default function useStockItemTableFilter() {
    const [state, dispatch] = useReducer(reducer, initialState);

    const updateFilter = (
        field: StockItemFilterField,
        condition: StockItemFilterCondition | null
    ) => {
        dispatch({type: "set-column-filter", field, condition});
    };

    const applyQuery = (onApply: (query: string) => void) => {
        let filters: StockItemFilters | undefined;
        try {
            filters = parseStockItemFilterQuery(state.query);
        } catch { /* Backend validates the submitted query and returns its error. */ }
        dispatch({type: "apply-query", query: state.query, filters});
        onApply(state.query);
    };

    return {
        filters: state.filters,
        query: state.query,
        updateFilter,
        updateQuery: (query: string) =>
            dispatch({type: "edit-query", query}),
        applyQuery,
        clearFilters: () => dispatch({type: "clear"})
    };
}
