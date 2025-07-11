// src/utils/formatters
export const currencyFormatter = {
  format: (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  },
  parse: (value) => {
    const parsed = Number(value
      .replace(/[^\d,]/g, '')
      .replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }
};

export const dimensionFormatter = {
  format: (value, unit) => `${value} ${unit}`,
  parse: (value) => {
    const parsed = parseFloat(value.replace(/[^\d.,]/g, '').replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }
};