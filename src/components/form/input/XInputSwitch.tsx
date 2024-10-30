import { Switch, Text, Box, Flex } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { XFormItemSwitch } from '../interface';
import { ConnectionStatus } from '../interface';
import { ModalInfo } from '../../../components/modal/ModalInfo';

export interface OnModalReady {
  close(): void;
  open(): void;
}

interface XInputSwitchProps extends XFormItemSwitch {}

export function XInputSwitch(props: XInputSwitchProps) {
  const [status, setStatus] = useState<ConnectionStatus>(
    props.value || ConnectionStatus.ACTIVE,
  );
  const [tempStatus, setTempStatus] = useState<ConnectionStatus>(
    props.value || ConnectionStatus.ACTIVE,
  );
  const [modal, setModal] = useState<OnModalReady | null>(null);

  useEffect(() => {
    setStatus(props.value || ConnectionStatus.ACTIVE);
    setTempStatus(props.value || ConnectionStatus.ACTIVE);
  }, [props.value]);

  const color = status === ConnectionStatus.ACTIVE ? 'green' : 'red';

  return (
    <Flex align={'center'}>
      <Switch
        id={props.id}
        isChecked={status === ConnectionStatus.ACTIVE}
        size="lg"
        border="solid 1px #C7C9D9"
        disabled={props.disabled}
        onChange={(e) => {
          // Set temporary status and open modal for confirmation
          const newStatus = e.target.checked
            ? ConnectionStatus.ACTIVE
            : ConnectionStatus.INACTIVE;
          setTempStatus(newStatus);
          modal?.open();
        }}
        colorScheme="green"
      />
      <Text ml={2}>
        {props.labelSwith} is currently{' '}
        <Text as="span" color={color} fontWeight="bold">
          {status}
        </Text>
      </Text>
      <ModalInfo
        title={
          <Text fontWeight="extrabold" fontSize="20px">
            Change Status {tempStatus}
          </Text>
        }
        mdWidth={500}
        setOnModalReady={setModal}
        isFooter={true}
        footerOkTitle="Confirm"
        footerCancelTitle="Cancel"
        handleFooterOk={() => {
          // Confirm the status change
          setStatus(tempStatus);
          props.onChange?.(tempStatus);
          modal?.close();
        }}
        handleFooterCancel={() => {
          // Revert the temporary status change on cancel
          setTempStatus(status);
          modal?.close();
        }}
      >
        <Text as="span" fontWeight={'semibold'}>
          Are you sure you want to change the status to{' '}
        </Text>
        <Text
          as="span"
          color={tempStatus === ConnectionStatus.ACTIVE ? 'green' : 'red'}
          fontWeight="bold"
        >
          {tempStatus}
        </Text>
        {props.labelSwith?.toLowerCase() === 'account bank' ? (
          tempStatus === ConnectionStatus.ACTIVE ? (
            <>
              {' '}
              ? <strong>Enabling</strong> this binding account will{' '}
              <strong>allow</strong> special price transfers to be performed on
              this account
            </>
          ) : (
            <>
              {' '}
              ? <strong>Disabling</strong> this binding account can result in
              transfer <strong>not being able</strong> to be performed special
              price for this account
            </>
          )
        ) : props.labelSwith?.toLowerCase() === 'master pg' ? (
          tempStatus === ConnectionStatus.ACTIVE ? (
            <>
              {' '}
              ? <strong>Enabling</strong> this payment gateway will{' '}
              <strong>allow</strong> transactions to be performed on this
              gateway
            </>
          ) : (
            <>
              {' '}
              ? <strong>Disabling</strong> this payment gateway can result in
              transactions <strong>not being able</strong> to be performed on
              this gateway
            </>
          )
        ) : tempStatus === ConnectionStatus.ACTIVE ? (
          <>
            {' '}
            ? <strong>Enabling</strong> this channel will <strong>allow</strong>{' '}
            transactions to be performed on this channel
          </>
        ) : (
          <>
            {' '}
            ? <strong>Disabling</strong> a channel can result in transactions{' '}
            <strong>not being able</strong> to be performed on this channel
          </>
        )}
      </ModalInfo>
    </Flex>
  );
}
