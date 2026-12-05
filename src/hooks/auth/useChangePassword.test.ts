import {act, renderHook} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {changePassword} from "../../api/AuthApi.ts";
import useChangePassword from "./useChangePassword.ts";

vi.mock("../../api/AuthApi.ts", () => ({
    changePassword: vi.fn(),
}));

const mockedChangePassword = vi.mocked(changePassword);

describe("useChangePassword", () => {
    beforeEach(() => {
        mockedChangePassword.mockReset();
    });

    it("does not call the API when required fields are missing", async () => {
        const {result} = renderHook(() => useChangePassword(vi.fn()));

        await act(async () => {
            await result.current.submit();
        });

        expect(result.current.error).toBe("Vyplňte všechna pole.");
        expect(mockedChangePassword).not.toHaveBeenCalled();
    });

    it("rejects passwords that do not match", async () => {
        const {result} = renderHook(() => useChangePassword(vi.fn()));

        act(() => {
            result.current.updateField("currentPassword", "old-password");
            result.current.updateField("newPassword", "new-password");
            result.current.updateField("confirmPassword", "different-password");
        });

        await act(async () => {
            await result.current.submit();
        });

        expect(result.current.error).toBe("Nová hesla se neshodují.");
        expect(mockedChangePassword).not.toHaveBeenCalled();
    });

    it("rejects a new password that is the same as the current password", async () => {
        const {result} = renderHook(() => useChangePassword(vi.fn()));

        act(() => {
            result.current.updateField("currentPassword", "same-password");
            result.current.updateField("newPassword", "same-password");
            result.current.updateField("confirmPassword", "same-password");
        });

        await act(async () => {
            await result.current.submit();
        });

        expect(result.current.error).toBe("Nové heslo musí být jiné než současné.");
        expect(mockedChangePassword).not.toHaveBeenCalled();
    });

    it("submits valid values and clears the form on success", async () => {
        mockedChangePassword.mockResolvedValue(undefined);
        const {result} = renderHook(() => useChangePassword(vi.fn()));

        act(() => {
            result.current.updateField("currentPassword", "old-password");
            result.current.updateField("newPassword", "new-password");
            result.current.updateField("confirmPassword", "new-password");
        });

        await act(async () => {
            await result.current.submit();
        });

        expect(mockedChangePassword).toHaveBeenCalledWith({
            currentPassword: "old-password",
            newPassword: "new-password",
            confirmPassword: "new-password",
        });
        expect(result.current.success).toBe("Heslo bylo úspěšně změněno.");
        expect(result.current.form).toEqual({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
        expect(result.current.saving).toBe(false);
    });

    it("shows an error when the API rejects the request", async () => {
        mockedChangePassword.mockRejectedValue(new Error("Rejected"));
        const {result} = renderHook(() => useChangePassword(vi.fn()));

        act(() => {
            result.current.updateField("currentPassword", "old-password");
            result.current.updateField("newPassword", "new-password");
            result.current.updateField("confirmPassword", "new-password");
        });

        await act(async () => {
            await result.current.submit();
        });

        expect(result.current.error).toBe(
            "Heslo se nepodařilo změnit. Ověřte současné heslo a zkuste to znovu."
        );
        expect(result.current.saving).toBe(false);
    });
});
