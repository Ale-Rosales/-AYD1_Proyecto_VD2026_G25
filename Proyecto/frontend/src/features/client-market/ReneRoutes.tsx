import { Route } from 'react-router-dom';
import { MarketPage } from './MarketPage';
import { OrdersPage } from '../client-orders/OrdersPage';

export const renePages = (
  <>
    <Route path="/client/catalog" element={<MarketPage />} />
    <Route path="/client/orders" element={<OrdersPage />} />
  </>
);
