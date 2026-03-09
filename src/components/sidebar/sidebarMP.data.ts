export interface SidebarDataMP {
  label: string;
  href?: string;
  logo?: string;
  logoActive?: string;
  children?: SidebarDataMP[];
  badge?: string;
}

export const PARTNER_SIDEBAR_DATA: SidebarDataMP[] = [
  {
    label: 'Dashboard',
    href: '/main/partner-dashboard',
    logo: '/icons/icon-gray-dashboard.svg',
    logoActive: '/icons/icon-red-dashboard.svg',
  },
  {
    label: 'Merchant Binaan',
    href: '/main/merchant-partner',
    logo: '/icons/icon-gray-merchant.svg',
    logoActive: '/icons/icon-red-merchant.svg',
  },
];
