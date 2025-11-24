export const getActivityIcon = (type) => {
  const map = {
    lead_created: 'mdi:account-plus',
    lead_updated: 'mdi:account-cog',
    lead_deleted: 'mdi:account-remove',
    contact_created: 'mdi:account-plus',
    contact_updated: 'mdi:account-cog',
    contact_deleted: 'mdi:account-remove',
    deal_created: 'fa6-solid:handshake-simple',
    deal_updated: 'fa6-solid:handshake-simple',
    deal_deleted: 'fa6-solid:handshake-simple-slash',
    service_created: 'material-symbols:design-services-rounded',
    service_updated: 'material-symbols:design-services-rounded',
    service_deleted: 'material-symbols:design-services-rounded',
    product_created: 'ant-design:product-filled',
    product_updated: 'ant-design:product-filled',
    product_deleted: 'ant-design:product-filled',
    quotation_created: 'mdi:invoice-text',
    quotation_updated: 'mdi:invoice-text',
    quotation_deleted: 'mdi:invoice-text-remove',
    invoice_created: 'mdi:invoice-text',
    invoice_updated: 'mdi:invoice-text',
    invoice_deleted: 'mdi:invoice-text-remove',
    company_created: 'mdi:office-building-plus',
    company_updated: 'mdi:office-building-cog',
    company_deleted: 'mdi:office-building-remove',
  };
  return map[type] || 'mdi:alert';
};

export const getActivityColor = (type) => {
  if (type.includes('created')) return 'text-green-600 w-6 h-6';
  if (type.includes('updated')) return 'text-yellow-600 w-6 h-6';
  if (type.includes('deleted')) return 'text-red-600 w-6 h-6';
  return 'text-gray-500 w-6 h-6';
};