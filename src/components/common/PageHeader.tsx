type Props = {
    title: string;
    actionLabel?: string;
    onAction?: () => void;
    showTitle?: boolean;
}

export default function PageHeader({
    title,
    actionLabel,
    onAction,
    showTitle = true
}:Props){
    const hasAction = Boolean(actionLabel && onAction);

    if (!showTitle && !hasAction) return null;

    return(
        <div className={`d-flex ${showTitle ? "justify-content-between" : "justify-content-end"} align-items-center mb-4`}>
            {showTitle && <h1>{title}</h1>}

            {hasAction && (
                <button
                    type="button"
                    className="btn btn-success"
                    onClick={onAction}
                >
                    + {actionLabel}
                </button>
            )}
        </div>
    )
}
