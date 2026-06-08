import React from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme, useNavigationState } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../theme/ThemeContext';
import { ScreenBackground, TAB_ACCENT_NAMES, type AccentName } from '../design-system';
import { PillTabBar } from './PillTabBar';
import HomeScreen from '../features/dashboard/screens/HomeScreen';
import InventoryListScreen from '../features/inventory/screens/InventoryListScreen';
import WarrantyScreen from '../features/warranty/screens/WarrantyScreen';
import MoreScreen from '../screens/MoreScreen';
import NewSaleScreen from '../features/sales/screens/NewSaleScreen';
import MechanicsListScreen from '../features/mechanics/screens/MechanicsListScreen';
import MechanicDetailScreen from '../features/mechanics/screens/MechanicDetailScreen';
import CreditSaleScreen from '../features/mechanics/screens/CreditSaleScreen';
import CustomersListScreen from '../features/customers/screens/CustomersListScreen';
import CustomerDetailScreen from '../features/customers/screens/CustomerDetailScreen';
import SalesRegisterScreen from '../features/register/screens/SalesRegisterScreen';
import SaleDetailScreen from '../features/register/screens/SaleDetailScreen';
import ReportsScreen from '../features/reports/screens/ReportsScreen';
import SuppliersListScreen from '../features/suppliers/screens/SuppliersListScreen';
import SupplierDetailScreen from '../features/suppliers/screens/SupplierDetailScreen';
import POListScreen from '../features/purchase-orders/screens/POListScreen';
import PODetailScreen from '../features/purchase-orders/screens/PODetailScreen';
import RaisePOScreen from '../features/purchase-orders/screens/RaisePOScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// Wrap a stack screen so it sits on the orb background with a fixed accent.
// Defined at module scope so the wrapped component identity stays stable.
function withOrbs<P extends object>(Comp: React.ComponentType<P>, accent: AccentName) {
  return function OrbScreen(props: P) {
    return (
      <ScreenBackground accent={accent}>
        <Comp {...props} />
      </ScreenBackground>
    );
  };
}

const NewSaleWithOrbs = withOrbs(NewSaleScreen, 'sale');
const MechanicsListWithOrbs = withOrbs(MechanicsListScreen, 'mechanics');
const MechanicDetailWithOrbs = withOrbs(MechanicDetailScreen, 'mechanics');
const CreditSaleWithOrbs = withOrbs(CreditSaleScreen, 'mechanics');
const CustomersListWithOrbs = withOrbs(CustomersListScreen, 'more');
const CustomerDetailWithOrbs = withOrbs(CustomerDetailScreen, 'more');
const SalesRegisterWithOrbs = withOrbs(SalesRegisterScreen, 'more');
const SaleDetailWithOrbs = withOrbs(SaleDetailScreen, 'more');
const ReportsWithOrbs = withOrbs(ReportsScreen, 'more');
const SuppliersListWithOrbs = withOrbs(SuppliersListScreen, 'more');
const SupplierDetailWithOrbs = withOrbs(SupplierDetailScreen, 'more');
const POListWithOrbs = withOrbs(POListScreen, 'more');
const PODetailWithOrbs = withOrbs(PODetailScreen, 'more');
const RaisePOWithOrbs = withOrbs(RaisePOScreen, 'more');

function MainTabs() {
  // Read the active tab index out of the nested tab navigator state so the
  // persistent ScreenBackground can crossfade its semantic orb.
  const tabIndex = useNavigationState((s) => {
    const main = s.routes.find((r) => r.name === 'Main');
    return (main?.state?.index as number | undefined) ?? 0;
  });

  return (
    <ScreenBackground accent={TAB_ACCENT_NAMES[tabIndex] ?? 'home'}>
      <Tabs.Navigator
        tabBar={(p) => <PillTabBar {...p} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      >
        <Tabs.Screen name="Home" component={HomeScreen} />
        <Tabs.Screen name="Inventory" component={InventoryListScreen} />
        <Tabs.Screen name="Warranty" component={WarrantyScreen} />
        <Tabs.Screen name="More" component={MoreScreen} />
      </Tabs.Navigator>
    </ScreenBackground>
  );
}

export function RootNav() {
  const { dark, t } = useTheme();
  const navTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme : DefaultTheme).colors,
      background: t.bg,
      card: t.bg,
      text: t.ink,
      border: t.glassBrd,
      primary: t.btnBg,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="NewSale"
          component={NewSaleWithOrbs}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Mechanics" component={MechanicsListWithOrbs} />
        <Stack.Screen name="MechanicDetail" component={MechanicDetailWithOrbs} />
        <Stack.Screen
          name="MechanicCreditSale"
          component={CreditSaleWithOrbs}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Customers" component={CustomersListWithOrbs} />
        <Stack.Screen name="CustomerDetail" component={CustomerDetailWithOrbs} />
        <Stack.Screen name="SalesRegister" component={SalesRegisterWithOrbs} />
        <Stack.Screen name="SaleDetail" component={SaleDetailWithOrbs} />
        <Stack.Screen name="Reports" component={ReportsWithOrbs} />
        <Stack.Screen name="Suppliers" component={SuppliersListWithOrbs} />
        <Stack.Screen name="SupplierDetail" component={SupplierDetailWithOrbs} />
        <Stack.Screen name="PurchaseOrders" component={POListWithOrbs} />
        <Stack.Screen name="PODetail" component={PODetailWithOrbs} />
        <Stack.Screen
          name="RaisePO"
          component={RaisePOWithOrbs}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
