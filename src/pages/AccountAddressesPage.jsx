import React from 'react';
import AccountLayout from '../components/AccountLayout';
import AddressSelector from '../components/AddressSelector';

export default function AccountAddressesPage() {
  return (
    <AccountLayout
      title="Saved Addresses"
      subtitle="Add, edit, or remove delivery addresses used during checkout."
    >
      <AddressSelector selectable={false} />
    </AccountLayout>
  );
}
