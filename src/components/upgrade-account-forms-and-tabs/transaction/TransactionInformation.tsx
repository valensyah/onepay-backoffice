import { Flex, Text } from '@chakra-ui/react';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
import { XForm } from '../../form/XForm';
import moment from 'moment';
import { currencyFormatter } from '@/components/input-number';

interface FormTransactionInformationProps {
  transaction?: Transaction;
  merchant_base_url: String;
}

export function FormTransactionInformation(
  props: FormTransactionInformationProps,
) {
  console.log(props);

  let customer_name, unique_number, status, label;
  let typeform = 'link';

  function getCustomerName(transaction: any) {
    const dataSources = [
      transaction?.data_ewallet,
      transaction?.data_virtual_account,
      transaction?.data_qris,
      transaction?.data_ovo,
    ];

    for (const dataSource of dataSources) {
      if (dataSource?.length > 0 && dataSource[0]?.customer_name) {
        return dataSource[0].customer_name;
      }
    }

    return '';
  }

  function getTelephone(transaction: any) {
    const dataSources = [
      transaction?.data_ewallet,
      transaction?.data_virtual_account,
      transaction?.data_qris,
      transaction?.data_ovo,
    ];

    for (const dataSource of dataSources) {
      if (dataSource?.length > 0) {
        const parsedData = JSON.parse(
          dataSource[0]?.transaction_id_third_party || '{}',
        );
        if (parsedData?.customer_phone) {
          return parsedData.customer_phone;
        }
      }
    }

    return '-';
  }

  function getCustomerEmail(transaction: any) {
    const dataSources = [
      transaction?.data_ewallet,
      transaction?.data_virtual_account,
      transaction?.data_qris,
      transaction?.data_ovo,
    ];

    for (const dataSource of dataSources) {
      if (dataSource?.length > 0) {
        const parsedData = JSON.parse(
          dataSource[0]?.transaction_id_third_party || '{}',
        );
        if (parsedData?.customer_email) {
          return parsedData.customer_email;
        }
      }
    }

    return '-';
  }

  const customerName = getCustomerName(props.transaction);
  const telephone = getTelephone(props.transaction);
  const customerEmail = getCustomerEmail(props.transaction);

  if (props.transaction?.data_ovo.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_ovo[0].status === 'WAITING_FOR_PAYMENT'
    ) {
      status = 'EXPIRED';
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_ovo[0].status === 'SETTLED'
    ) {
      status = 'PAID & SETTLED';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ovo[0].status === 'PAID'
    ) {
      status = 'PAID';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ovo[0].status === 'FAILED'
    ) {
      status = 'FAILED';
    } else {
      status = 'UNPAID';
    }
    customer_name = props?.transaction?.data_ovo[0].customer_name;
    unique_number = props.transaction?.data_ovo[0].payment_code;
    label = 'OVO';
    typeform = 'constant';
  }

  if (props.transaction?.data_ewallet.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_ewallet[0].status === 'WAITING_FOR_PAYMENT'
    ) {
      status = 'EXPIRED';
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_ewallet[0].status === 'SETTLED'
    ) {
      status = 'PAID & SETTLED';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ewallet[0].status === 'PAID'
    ) {
      status = 'PAID';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ewallet[0].status === 'FAILED'
    ) {
      status = 'FAILED';
    } else {
      status = 'UNPAID';
    }
    customer_name = props?.transaction?.data_ewallet[0].customer_name;
    unique_number = props.transaction?.data_ewallet[0].payment_code;
    label = 'E-Wallet';
    typeform = 'constant';
  }

  if (props.transaction?.data_qris.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_qris[0].status === 'WAITING_FOR_PAYMENT'
    ) {
      status = 'EXPIRED';
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_qris[0].status === 'SETTLED'
    ) {
      status = 'PAID & SETTLED';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_qris[0].status === 'PAID'
    ) {
      status = 'PAID';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_qris[0].status === 'FAILED'
    ) {
      status = 'FAILED';
    } else {
      status = 'UNPAID';
    }
    unique_number = ``;
    label = 'QR Image';
    customer_name = props?.transaction?.data_qris[0].customer_name;
    typeform = 'link';
  }

  // Virtual Account
  if (props.transaction?.data_virtual_account.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_virtual_account[0].status ===
        'WAITING_FOR_PAYMENT'
    ) {
      status = 'EXPIRED';
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_virtual_account[0].status === 'SETTLED'
    ) {
      status = 'PAID & SETTLED';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_virtual_account[0].status === 'PAID'
    ) {
      status = 'PAID';
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_virtual_account[0].status === 'FAILED'
    ) {
      status = 'FAILED';
    } else {
      status = 'UNPAID';
    }
    customer_name = props?.transaction?.data_virtual_account[0].customer_name;
    unique_number =
      props.transaction?.data_virtual_account[0].virtual_account_number;
    label = 'Virtual Account';
    typeform = 'constant';
  }

  return (
    <Flex p={'8px 24px'} direction={'column'} gap={'6px'}>
      <Text fontWeight={600}>Payment Detail</Text>
      {props.transaction?.data_ovo.length! > 0 && (
        <XForm
          type={'spec1'}
          gap={0}
          forms={[
            {
              label: 'Identifier ID',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(props.transaction?.identifier_id),
              placeholder: 'Reference',
            },
            {
              label: 'Partner Reff',
              key: '',
              prefix: ':',
              type: 'constant',
              value: props.transaction?.partner_reff??"-",
            },
            {
              label: 'Payment Gateway',
              key: '',
              prefix: ':',
              type: 'badge',
              value: String(
                props.transaction?.pg_name || props.transaction?.type?.assign_payment_method?.pg?.name || '-',
              ),
              placeholder: 'Reference',
            },
            {
              label: 'PG Code',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.pg.pg_code,
              ),
              placeholder: 'Reference',
            },
            {
              label: 'Payment Type',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.channel.name,
              ),
              placeholder: 'Reference',
            },
          ]}
        />
      )}
      {props.transaction?.data_ewallet.length! > 0 && (
        <XForm
          type={'spec1'}
          gap={0}
          forms={[
            {
              label: 'Identifier ID',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(props.transaction?.identifier_id),
              placeholder: 'Reference',
            },
            {
              label: 'Partner Reff',
              key: '',
              prefix: ':',
              type: 'constant',
              value: props.transaction?.partner_reff??"-",
            },
            {
              label: 'Payment Gateway',
              key: '',
              prefix: ':',
              type: 'badge',
              value: String(
                props.transaction?.pg_name || props.transaction?.type?.assign_payment_method?.pg?.name || '-',
              ),
              placeholder: 'Reference',
            },
            {
              label: 'PG Code',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.pg.pg_code,
              ),
              placeholder: 'Reference',
            },
            {
              label: 'Payment Type',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.channel.name,
              ),
              placeholder: 'Reference',
            },
          ]}
        />
      )}
      {props.transaction?.data_qris.length! > 0 && (
        <XForm
          type={'spec1'}
          gap={0}
          forms={[
            {
              label: 'Reference',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(props.transaction?.identifier_id),
              placeholder: 'Reference',
            },
            {
              label: 'Partner Reff',
              key: '',
              prefix: ':',
              type: 'constant',
              value: props.transaction?.partner_reff??"-",
            },
            {
              label: 'Payment Gateway',
              key: '',
              prefix: ':',
              type: 'badge',
              value: String(
                props.transaction?.pg_name || props.transaction?.type?.assign_payment_method?.pg?.name || '-',
              ),
              placeholder: 'Reference',
            },
            {
              label: 'PG Code',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.pg.pg_code,
              ),
              placeholder: 'Reference',
            },
            {
              label: 'Customer Name',
              key: '',
              prefix: ':',
              type: 'constant',
              value: customer_name,
              placeholder: 'Reference',
            },
            {
              label: 'Payment Type',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.channel.name,
              ),
              placeholder: 'Reference',
            },
            {
              label: label,
              key: '',
              prefix: ':',
              type: 'constant',
              value: '-',
              placeholder: 'Reference',
            },
          ]}
        />
      )}
      {props.transaction?.data_virtual_account.length! > 0 && (
        <XForm
          type={'spec1'}
          gap={0}
          forms={[
            {
              label: 'Identifier ID',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(props.transaction?.identifier_id),
              placeholder: 'Reference',
            },
            {
              label: 'Partner Reff',
              key: '',
              prefix: ':',
              type: 'constant',
              value: props.transaction?.partner_reff??"-",
            },
            {
              label: 'Payment Gateway',
              key: '',
              prefix: ':',
              type: 'badge',
              value: String(
                props.transaction?.pg_name || props.transaction?.type?.assign_payment_method?.pg?.name || '-',
              ),
              placeholder: 'Reference',
            },
            {
              label: 'PG Code',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.pg.pg_code,
              ),
              placeholder: 'Reference',
            },
            {
              label: 'Payment Type',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.type.assign_payment_method.channel.name,
              ),
              placeholder: 'Reference',
            },
            {
              label: 'Virtual Account Number',
              key: '',
              prefix: ':',
              type: 'constant',
              value: String(
                props.transaction?.data_virtual_account[0]
                  .virtual_account_number,
              ),
            },
          ]}
        />
      )}
      <Text fontWeight={600}>Transaction Detail</Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[
          {
            label: 'Reference',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transaction?.id),
            placeholder: 'Reference',
          },
          {
            label: 'Amount (IDR)',
            key: '',
            prefix: ':',
            type: 'constant',
            value: currencyFormatter.format(Number(props.transaction?.amount)),
            placeholder: 'Reference',
          },
          {
            label: 'Fee',
            key: '',
            prefix: ':',
            type: 'constant',
            value: Number(props.transaction?.fee_final).toString(),
          },
          {
            label: 'Aditional Fee',
            key: '',
            prefix: ':',
            type: 'constant',
            value: Number(props.transaction?.aditional_fee_final).toString(),
          },
          {
            label: 'Fee Final',
            key: '',
            prefix: ':',
            type: 'constant',
            value: (
              Number(props.transaction?.aditional_fee_final) +
              Number(props.transaction?.fee_final)
            ).toString(),
          },
          {
            label: 'Transaction Date ',
            key: '',
            prefix: ':',
            type: 'constant',
            value: moment(String(props.transaction?.created_at)).format(
              'YYYY-MM-DD HH:mm:ss',
            ),
            placeholder: 'Reference',
          },
          {
            label: 'Status',
            key: '',
            prefix: ':',
            type: 'badge',
            color:
              status === 'PAID & SETTLED' || status === 'PAID'
                ? 'green'
                : status === 'FAILED' || status === 'EXPIRED'
                ? 'red'
                : 'gray',
            value: String(status),
            placeholder: 'Reference',
          },
        ]}
      />
      <Text fontWeight={600}>Customer Detail</Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[
          {
            label: 'Merchant',
            key: '',
            prefix: ':',
            type: 'constant',
            value: String(props.transaction?.merchant.name),
            placeholder: 'Reference',
          },
          {
            label: 'Customer Name',
            key: '',
            prefix: ':',
            type: 'constant',
            value: customerName,
            placeholder: 'Reference',
          },
          {
            label: 'Telephone',
            key: '',
            prefix: ':',
            type: 'constant',
            value: telephone,
            placeholder: 'Reference',
          },
          {
            label: 'Email',
            key: '',
            prefix: ':',
            type: 'constant',
            value: customerEmail,
            placeholder: 'Reference',
          },
        ]}
      />
    </Flex>
  );
}
