import {useState} from "react";
import {changePassword} from "../../api/AuthApi.ts";
import type {ChangePasswordRequest} from "../../types/auth.ts";

const emptyForm: ChangePasswordRequest = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
};

const useChangePassword = (onClose: () => void) => {
    const [form, setForm] = useState<ChangePasswordRequest>(emptyForm);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    const close = () => {
        if (saving) return;
        setForm(emptyForm);
        setError("");
        setSuccess("");
        onClose();
    };

    const updateField = (field: keyof ChangePasswordRequest, value: string) => {
        setForm(current => ({...current, [field]: value}));
        setError("");
        setSuccess("");
    };

    const submit = async () => {
        setError("");
        setSuccess("");

        if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
            setError("Vyplňte všechna pole.");
            return;
        }

        if (form.newPassword !== form.confirmPassword) {
            setError("Nová hesla se neshodují.");
            return;
        }

        if (form.currentPassword === form.newPassword) {
            setError("Nové heslo musí být jiné než současné.");
            return;
        }

        setSaving(true);
        try {
            await changePassword(form);
            setForm(emptyForm);
            setSuccess("Heslo bylo úspěšně změněno.");
        } catch {
            setError("Heslo se nepodařilo změnit. Ověřte současné heslo a zkuste to znovu.");
        } finally {
            setSaving(false);
        }
    };

    return {
        form,
        error,
        success,
        saving,
        close,
        updateField,
        submit
    };
};

export default useChangePassword;
