import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

const lazyPage = (resolver) => lazy(resolver);

const pages = {
  Landing: lazyPage(() => import('./pages/public/LandingPage')),
  About: lazyPage(() => import('./pages/public/AboutPage')),
  Features: lazyPage(() => import('./pages/public/FeaturesPage')),
  HowItWorks: lazyPage(() => import('./pages/public/HowItWorksPage')),
  RoleLogin: lazyPage(() => import('./pages/public/RoleLoginPage')),
  RegisterCustomer: lazyPage(() => import('./pages/public/RegisterCustomerPage')),
  RegisterVendor: lazyPage(() => import('./pages/public/RegisterVendorPage')),
  RegisterStaff: lazyPage(() => import('./pages/public/RegisterStaffPage')),

  CustomerHome: lazyPage(() => import('./pages/customer/CustomerHome')),
  ProductOffers: lazyPage(() => import('./pages/customer/ProductOffers')),
  CreateRequest: lazyPage(() => import('./pages/customer/CreateRequest')),
  MyRequests: lazyPage(() => import('./pages/customer/MyRequests')),
  RequestDetail: lazyPage(() => import('./pages/customer/RequestDetail')),
  CustomerProfile: lazyPage(() => import('./pages/customer/CustomerProfile')),
  CustomerOrders: lazyPage(() => import('./pages/customer/CustomerOrders')),
  CustomerPayments: lazyPage(() => import('./pages/customer/CustomerPayments')),
  RetailOrderTrack: lazyPage(() => import('./pages/customer/RetailOrderTrack')),

  ShopkeeperHome: lazyPage(() => import('./pages/shopkeeper/ShopkeeperHome')),
  IncomingRequests: lazyPage(() => import('./pages/shopkeeper/IncomingRequests')),
  VendorSearch: lazyPage(() => import('./pages/shopkeeper/VendorSearch')),
  ShopkeeperEnquiries: lazyPage(() => import('./pages/shopkeeper/VendorEnquiries')),
  PurchaseOrders: lazyPage(() => import('./pages/shopkeeper/PurchaseOrders')),
  PurchaseOrderDetails: lazyPage(() => import('./pages/shopkeeper/PurchaseOrderDetails')),
  ShopkeeperReports: lazyPage(() => import('./pages/shopkeeper/ShopkeeperReports')),
  ShopkeeperProfile: lazyPage(() => import('./pages/shopkeeper/ShopkeeperProfile')),
  RetailInventory: lazyPage(() => import('./pages/shopkeeper/RetailInventory')),
  ShopkeeperRetailOrders: lazyPage(() => import('./pages/shopkeeper/RetailOrders')),

  VendorHome: lazyPage(() => import('./pages/vendor/VendorHome')),
  ProductStock: lazyPage(() => import('./pages/vendor/ProductStock')),
  VendorEnquiries: lazyPage(() => import('./pages/vendor/VendorEnquiries')),
  VendorOrders: lazyPage(() => import('./pages/vendor/VendorOrders')),
  VendorInvoices: lazyPage(() => import('./pages/vendor/VendorInvoices')),
  VendorProfile: lazyPage(() => import('./pages/vendor/VendorProfile')),

  WarehouseHome: lazyPage(() => import('./pages/warehouse/WarehouseHome')),
  IncomingOrders: lazyPage(() => import('./pages/warehouse/IncomingOrders')),
  GoodsReceipt: lazyPage(() => import('./pages/warehouse/GoodsReceipt')),
  ReceivedInventory: lazyPage(() => import('./pages/warehouse/ReceivedInventory')),
  WarehouseProfile: lazyPage(() => import('./pages/warehouse/WarehouseProfile')),

  FinanceHome: lazyPage(() => import('./pages/finance/FinanceHome')),
  FinanceOrders: lazyPage(() => import('./pages/finance/FinanceOrders')),
  FinanceReceipts: lazyPage(() => import('./pages/finance/FinanceReceipts')),
  FinanceInvoices: lazyPage(() => import('./pages/finance/FinanceInvoices')),
  ThreeWayReconciliation: lazyPage(() => import('./pages/finance/ThreeWayReconciliation')),
  PaymentRecords: lazyPage(() => import('./pages/finance/PaymentRecords')),
  FinanceReports: lazyPage(() => import('./pages/finance/FinanceReports')),
  FinanceProfile: lazyPage(() => import('./pages/finance/FinanceProfile')),

  AdminHome: lazyPage(() => import('./pages/admin/AdminHome')),
};

const publicRoutes = [
  { path: '/', element: <pages.Landing /> },
  { path: '/about', element: <pages.About /> },
  { path: '/features', element: <pages.Features /> },
  { path: '/how-it-works', element: <pages.HowItWorks /> },
  { path: '/login/:roleName', element: <pages.RoleLogin /> },
  { path: '/register/customer', element: <pages.RegisterCustomer /> },
  { path: '/register/vendor', element: <pages.RegisterVendor /> },
  { path: '/register/shopkeeper', element: <pages.RegisterStaff role="Shopkeeper" /> },
  { path: '/register/finance', element: <pages.RegisterStaff role="Finance" /> },
];

const portalRoutes = [
  {
    path: '/customer',
    role: 'Customer',
    routes: [
      { path: 'home', element: <pages.CustomerHome /> },
      { path: 'products/:productId', element: <pages.ProductOffers /> },
      { path: 'create-request', element: <pages.CreateRequest /> },
      { path: 'requests', element: <pages.MyRequests /> },
      { path: 'requests/:id', element: <pages.RequestDetail /> },
      { path: 'retail-orders/:id', element: <pages.RetailOrderTrack /> },
      { path: 'orders', element: <pages.CustomerOrders /> },
      { path: 'payments', element: <pages.CustomerPayments /> },
      { path: 'profile', element: <pages.CustomerProfile /> },
    ],
  },
  {
    path: '/shopkeeper',
    role: 'Shopkeeper',
    routes: [
      { path: 'home', element: <pages.ShopkeeperHome /> },
      { path: 'requests', element: <pages.IncomingRequests /> },
      { path: 'vendors', element: <pages.VendorSearch /> },
      { path: 'enquiries', element: <pages.ShopkeeperEnquiries /> },
      { path: 'orders', element: <pages.PurchaseOrders /> },
      { path: 'orders/:id', element: <pages.PurchaseOrderDetails /> },
      { path: 'retail-orders', element: <pages.ShopkeeperRetailOrders /> },
      { path: 'reports', element: <pages.ShopkeeperReports /> },
      { path: 'inventory', element: <pages.RetailInventory /> },
      { path: 'profile', element: <pages.ShopkeeperProfile /> },
    ],
  },
  {
    path: '/vendor',
    role: 'Vendor',
    routes: [
      { path: 'home', element: <pages.VendorHome /> },
      { path: 'products', element: <pages.ProductStock /> },
      { path: 'enquiries', element: <pages.VendorEnquiries /> },
      { path: 'orders', element: <pages.VendorOrders /> },
      { path: 'invoices', element: <pages.VendorInvoices /> },
      { path: 'profile', element: <pages.VendorProfile /> },
    ],
  },
  {
    path: '/warehouse',
    role: 'Warehouse',
    routes: [
      { path: 'home', element: <pages.WarehouseHome /> },
      { path: 'incoming-orders', element: <pages.IncomingOrders /> },
      { path: 'receipts', element: <pages.GoodsReceipt /> },
      { path: 'inventory', element: <pages.ReceivedInventory /> },
      { path: 'profile', element: <pages.WarehouseProfile /> },
    ],
  },
  {
    path: '/finance',
    role: 'Finance',
    routes: [
      { path: 'home', element: <pages.FinanceHome /> },
      { path: 'purchase-orders', element: <pages.FinanceOrders /> },
      { path: 'receipts', element: <pages.FinanceReceipts /> },
      { path: 'invoices', element: <pages.FinanceInvoices /> },
      { path: 'reconciliation', element: <pages.ThreeWayReconciliation /> },
      { path: 'payments', element: <pages.PaymentRecords /> },
      { path: 'reports', element: <pages.FinanceReports /> },
      { path: 'profile', element: <pages.FinanceProfile /> },
    ],
  },
  {
    path: '/admin',
    role: 'Admin',
    routes: [
      { path: 'home', element: <pages.AdminHome /> },
    ],
  },
];

const RouteFallback = () => (
  <div className="min-h-[40vh] flex items-center justify-center" role="status" aria-live="polite">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin" />
  </div>
);

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {publicRoutes.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}

        {portalRoutes.map((portal) => (
          <Route
            key={portal.path}
            path={portal.path}
            element={
              <ProtectedRoute allowedRoles={[portal.role]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {portal.routes.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            <Route index element={<Navigate to="home" replace />} />
          </Route>
        ))}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
