import {expect, test} from "@playwright/test";

test.beforeEach(async ({page}) => {
    await page.goto("/");
});

test("successful login stores session and opens dashboard", async ({page}) => {
    await page.route("**/api/auth/login", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                success: true,
                token: "e2e-test-token",
                role: "WAREHOUSE_WORKER",
                username: "test.worker",
                permissions: ["ORDERS_PICK"],
            }),
        });
    });

    await page.getByPlaceholder("Zadejte přihlašovací jméno").fill("test.worker");
    await page.getByPlaceholder("Zadejte heslo").fill("test-password");
    await page.getByRole("button", {name: "Přihlásit se"}).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("button", {name: "test.worker"})).toBeVisible();
    await expect.poll(() => page.evaluate(() => localStorage.getItem("token")))
        .toBe("e2e-test-token");
});

test("invalid credentials show an error and leave the user signed out", async ({page}) => {
    await page.route("**/api/auth/login", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({success: false, message: "Neplatné přihlašovací údaje"}),
        });
    });

    page.once("dialog", async (dialog) => {
        expect(dialog.message()).toBe("Neplatné přihlašovací údaje");
        await dialog.accept();
    });

    await page.getByPlaceholder("Zadejte přihlašovací jméno").fill("wrong.user");
    await page.getByPlaceholder("Zadejte heslo").fill("wrong-password");
    await page.getByRole("button", {name: "Přihlásit se"}).click();

    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("token"))).toBeNull();
});

test("dashboard redirects unauthenticated users to login", async ({page}) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("button", {name: "Přihlásit se"})).toBeVisible();
});

test("signed-in user can change password from the account menu", async ({page}) => {
    await page.route("**/api/auth/login", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                success: true,
                token: "e2e-test-token",
                role: "WAREHOUSE_WORKER",
                username: "test.worker",
                permissions: ["ORDERS_PICK"],
            }),
        });
    });
    await page.route("**/api/account/password", async (route) => {
        expect(route.request().method()).toBe("PUT");
        expect(route.request().headers()["authorization"]).toBe("Bearer e2e-test-token");
        await route.fulfill({status: 204});
    });

    await page.getByPlaceholder("Zadejte přihlašovací jméno").fill("test.worker");
    await page.getByPlaceholder("Zadejte heslo").fill("current-password");
    await page.getByRole("button", {name: "Přihlásit se"}).click();
    await page.getByRole("button", {name: "test.worker"}).click();
    await page.getByRole("button", {name: "Změnit heslo"}).click();

    await page.getByLabel("Současné heslo").fill("current-password");
    await page.getByLabel("Nové heslo").fill("new-password");
    await page.getByLabel("Potvrzení nového hesla").fill("new-password");
    await page.getByRole("button", {name: "Změnit heslo"}).click();

    await expect(page.getByText("Heslo bylo úspěšně změněno.")).toBeVisible();
});
