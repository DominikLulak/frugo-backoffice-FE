import type {FormEvent} from "react";
import useChangePassword from "../../hooks/auth/useChangePassword.ts";
import BaseModal from "../common/modal/BaseModal.tsx";
import ModalActions from "../common/modal/ModalActions.tsx";

type Props = {
    show: boolean;
    onClose: () => void;
};

export default function ChangePasswordModal({show, onClose}: Props) {
    const {
        form,
        error,
        success,
        saving,
        close,
        updateField,
        submit
    } = useChangePassword(onClose);

    if (!show) return null;

    return (
        <BaseModal
            title="Změnit heslo"
            onClose={close}
            footer={
                <ModalActions
                    onCancel={close}
                    onSubmit={submit}
                    cancelText="Zavřít"
                    submitText="Změnit heslo"
                    loadingText="Měním heslo..."
                    isLoading={saving}
                    submitDisabled={Boolean(success)}
                />
            }
        >
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form id="change-password-form" onSubmit={(event: FormEvent<HTMLFormElement>) => {
                event.preventDefault();
                void submit();
            }}>
                <div className="mb-3">
                    <label className="form-label" htmlFor="current-password">Současné heslo</label>
                    <input
                        id="current-password"
                        type="password"
                        className="form-control"
                        autoComplete="current-password"
                        value={form.currentPassword}
                        onChange={event => updateField("currentPassword", event.target.value)}
                        disabled={saving}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label" htmlFor="new-password">Nové heslo</label>
                    <input
                        id="new-password"
                        type="password"
                        className="form-control"
                        autoComplete="new-password"
                        value={form.newPassword}
                        onChange={event => updateField("newPassword", event.target.value)}
                        disabled={saving}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label" htmlFor="confirm-new-password">Potvrzení nového hesla</label>
                    <input
                        id="confirm-new-password"
                        type="password"
                        className="form-control"
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={event => updateField("confirmPassword", event.target.value)}
                        disabled={saving}
                        required
                    />
                </div>
            </form>
        </BaseModal>
    );
}
