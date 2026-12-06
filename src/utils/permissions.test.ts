import {afterEach, describe, expect, it} from "vitest";
import {hasPermission} from "./permissions.ts";

describe("hasPermission", () => {
    afterEach(() => {
        localStorage.clear();
    });

    it("returns true when the stored permission list contains the permission", () => {
        localStorage.setItem("permissions", JSON.stringify(["ORDERS_READ", "ORDERS_PICK"]));

        expect(hasPermission("ORDERS_PICK")).toBe(true);
    });

    it("returns false when the permission is not present", () => {
        localStorage.setItem("permissions", JSON.stringify(["ORDERS_READ"]));

        expect(hasPermission("ORDERS_PICK")).toBe(false);
    });

    it("returns false when no permissions have been stored", () => {
        expect(hasPermission("ORDERS_READ")).toBe(false);
    });
});
