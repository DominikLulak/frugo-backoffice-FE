import {render, screen} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.tsx";

const renderProtectedRoute = () => render(
    <MemoryRouter initialEntries={["/private"]}>
        <Routes>
            <Route path="/dashboard" element={<p>Dashboard</p>} />
            <Route
                path="/private"
                element={
                    <ProtectedRoute permission="ORDERS_PICK">
                        <p>Order picking</p>
                    </ProtectedRoute>
                }
            />
        </Routes>
    </MemoryRouter>
);

describe("ProtectedRoute", () => {
    it("redirects to the dashboard when the permission is missing", () => {
        localStorage.setItem("permissions", JSON.stringify(["ORDERS_READ"]));

        renderProtectedRoute();

        expect(screen.getByText("Dashboard")).toBeInTheDocument();
        expect(screen.queryByText("Order picking")).not.toBeInTheDocument();
    });

    it("renders the page when the required permission is present", () => {
        localStorage.setItem("permissions", JSON.stringify(["ORDERS_PICK"]));

        renderProtectedRoute();

        expect(screen.getByText("Order picking")).toBeInTheDocument();
    });
});
