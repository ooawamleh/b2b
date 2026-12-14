import { createBrowserRouter } from "react-router";
import { WelcomePage } from "./components/WelcomePage";
import { DashboardLayout } from "./components/DashboardLayout";
import { RestaurantInfo } from "./components/RestaurantInfo";
import { HallManagement } from "./components/HallManagement";
import { Analytics } from "./components/Analytics";
import { Checkout } from "./components/Checkout";
import { Reservations } from "./components/Reservations";
import { Promotions } from "./components/Promotions";
import { ZonesConfig } from "./components/ZonesConfig";
import { Home, Operations, Facilities, Tips, Customers, Upselling } from "./components/WorkspacePages";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: WelcomePage,
  },
  {
    path: "/dashboard",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Home },
      { path: "home", Component: Home },
      { path: "operations", Component: Operations },
      { path: "facilities", Component: Facilities },
      { path: "tips", Component: Tips },
      { path: "customers", Component: Customers },
      { path: "upselling", Component: Upselling },
      { path: "reservations", Component: Reservations },
      { path: "info", Component: RestaurantInfo },
      { path: "halls", Component: HallManagement },
      { path: "zones", Component: ZonesConfig },
      { path: "promotions", Component: Promotions },
      { path: "analytics", Component: Analytics },
      { path: "checkout", Component: Checkout },
    ],
  },
]);
