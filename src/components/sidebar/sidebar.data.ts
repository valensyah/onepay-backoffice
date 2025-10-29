export interface SidebarData {
  label: string;
  href?: string;
  logo?: string;
  logoActive?: string;
  code?: string[];
  children?: SidebarData[];
  badge?: string;
}

export const NEW_SIDEBAR_DATA: SidebarData[] = [
  {
    label: 'Dashboard',
    href: '/main',
    logo: '/icons/icon-gray-dashboard.svg',
    logoActive: '/icons/icon-red-dashboard.svg',
    code: ['dashboard'],
  },
  {
    label: 'KYC',
    href: '/main/kyc',
    logo: '/icons/icon-gray-kyc.svg',
    logoActive: '/icons/icon-red-kyc.svg',
    code: ['kyc'],
  },
  {
    label: 'Merchant',
    logo: '/icons/icon-gray-merchant.svg',
    logoActive: '/icons/icon-red-merchant.svg',
    children: [
      {
        label: 'Basic Merchant',
        href: '/main/merchant-sandbox',
        logo: '/icons/icon-gray-merchant.svg',
        logoActive: '/icons/icon-red-merchant.svg',
        code: ['merchant-basic'],
      },
      {
        label: 'Verified Merchant',
        href: '/main/merchant-production',
        logo: '/icons/icon-gray-merchant.svg',
        logoActive: '/icons/icon-red-merchant.svg',
        code: ['merchant-verified'],
      },
    ],
  },
  {
    label: 'Transaction',
    href: '/main/transaction',
    logo: '/icons/icon-gray-transaction.svg',
    logoActive: '/icons/icon-red-transaction.svg',
    code: ['transaction'],
  },
  {
    label: 'Balance',
    href: '/main/balance',
    logo: '/icons/balance.svg',
    logoActive: '/icons/balance-red.svg',
    children: [
      {
        label: 'Merchants',
        href: '/main/balance/merchant',
        code: ['merchant-available-balance'],
      },
      {
        label: 'PG',
        href: '/main/balance/pg',
        code: ['balance-pg'],
      },
    ],
  },
  {
    label: 'Profit',
    href: '/main/profit',
    logo: '/icons/status-up.svg',
    logoActive: '/icons/status-up.svg',
    children: [
      {
        label: 'Merchant Profit',
        href: '/main/profit/merchant',
        code: ['profit'],
      },
    ],
  },
  {
    label: 'Send Money',
    href: '/main/saldo',
    logo: '/icons/wallet.svg',
    logoActive: '/icons/wallet-red.svg',
    children: [
      // {
      //   label: 'History Topup',
      //   href: '/main/saldo/topup',
      //   code: 'topup',
      // },
      {
        label: 'History Transfer',
        href: '/main/saldo/transfer',
        code: ['transfer'],
      },
    ],
  }, //{
  //   label: 'Void & Refund',
  //   href: '/main/void-refund',
  //   logo: '/icons/icon-menu-refund.svg',
  //   logoActive: '/icons/icon-menu-refund.svg',
  //   code: 'void-refund'
  // }, {
  //   label: 'Report',
  //   href: '/main/report',
  //   logo: '/icons/icon-menu-transaction.svg',
  //   logoActive: '/icons/icon-menu-transaction.svg',
  //   code: 'transaction'
  // }, {
  // label: 'Settlement Final',
  // href: '/main/settlement/final',
  // logo: '/icons/icon-gray-settlement.svg',
  // logoActive: '/icons/icon-red-settlement.svg',
  // code: 'settlement-final',
  // children: [{
  //   label: 'Matching Data Trx & Settle',
  //   href: '/main/settlement/matching',
  //   code: 'settlement-matching'
  // }, {
  //   label: 'Mark Settlement',
  //   href: '/main/settlement/mark',
  //   code: 'settlement-mark'
  // }, {
  //   label: 'Settlement Final',
  //   href: '/main/settlement/final',
  //   code: 'settlement-final'
  // }]
  //}, {
  // {
  //   // }, {
  //   //   label: 'Disbursement',
  //   //   href: '/main/disbursement',
  //   //   logo: '/icons/icon-gray-disbursement.svg',
  //   //   logoActive: '/icons/icon-red-disbursement.svg',
  //   //   code: 'disbursement'
  //   // }, {
  //   //   label: 'FDS Control',
  //   //   href: '/main/fds',
  //   //   logo: '/icons/guard.svg',
  //   //   logoActive: '/icons/guard.svg',
  //   //   code: 'fds'
  //   // }, {
  //   label: 'Fee Management',
  //   href: '/main/payment-method',
  //   logo: '/icons/icon-gray-wallet.svg',
  //   logoActive: '/icons/icon-red-wallet.svg',
  //   code: 'fee-management',
  // },
  {
    label: "Withdrawal",
    logo: "/icons/withdrawal.svg",
    logoActive: "/icons/withdrawal-blue.svg",
    children: [
      {
        label: "New Withdrawal",
        href: "/main/withdrawal",
        code: ["withdrawal"],
      },
      {
        label: 'History Withdrawal',
        href: '/main/withdrawal/history',
        code: ['withdrawal'],
      },
      {
        label: "Setup Fee",
        href: "/main/withdrawal/setup-fee",
        code: ["set-up-fee-withdrawal"],
      },
    ]
  },
  {
    label: 'Multi Biller',
    href: '/main/multi-biller',
    logo: '/icons/arrow-swap.svg',
    logoActive: '/icons/icon-red-multi-biller.svg',
    children: [
      {
        label: 'Master Channel',
        href: '/main/multi-biller-channel',
        code: ['master-channel'],
      },
      {
        label: 'Master PG',
        href: '/main/multi-biller-pg',
        code: ['master-pg'],
      },
      {
        label: 'Setup Biller',
        href: '/main/multi-biller-setup',
        code: ['setup-biller'],
      },
      {
        label: 'MID Biller',
        href: '/main/mid-biller',
        code: ['mid-biller'],
      },
    ],
  },
  {
    label: 'Whitelist IP',
    href: '/main/whitelist-ip',
    logo: '/icons/whitelist.svg',
    logoActive: '/icons/whitelist-red.svg',
    code: ['whitelist-ip'],
  },
  {
    label: 'Void & Refund',
    href: '/main/void-refund',
    logo: '/icons/icon-menu-refund.svg',
    logoActive: '/icons/icon-menu-refund.svg',
    code: ['void-refund'],
  },
  {
    label: 'Watchlist',
    href: '/main/watchlist-fraud',
    logo: '/icons/watchlist.svg',
    logoActive: '/icons/watchlist-red.svg',
    code: ['watchlist-fraud'],
  },
  {
    label: 'Settlement',
    href: '/main/settlement',
    logo: '/icons/icon-gray-settlement.svg',
    logoActive: '/icons/icon-red-settlement.svg',
    code: ['settlement'],
  },
  {
    label: 'Setting',
    logo: '/icons/icon-gray-setting.svg',
    logoActive: '/icons/icon-red-setting.svg',
    children: [
      {
        label: 'Group Management',
        href: '/main/group-role',
        code: ['group'],
      },
      {
        label: 'Partner Management',
        href: '/main/partner',
        code: ['partner'],
      },
      {
        label: 'Role Management',
        href: '/main/role',
        code: ['role'],
      },
      {
        label: 'Admin Management',
        href: '/main/admin',
        code: ['admin'],
      },
      {
        label: 'Activities Log',
        href: '/main/activities-log',
        code: ['admin-log', 'core-log'],
      },
      {
        label: 'Constants',
        href: '/main/constants',
        code: ['constants'],
      },
      {
        label: 'Account Binding',
        href: '/main/account-binding',
        code: ['account-binding'],
      },
      {
        //   label: 'FDS',
        //   href: '/main/fds',
        //   code: 'admin'
        // }, {
        label: 'TnC & Privacy Policy',
        href: '/main/tnc',
        code: ['tnc'],
      },
    ],
  },
];
