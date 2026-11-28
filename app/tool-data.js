// The two small tool shelves' sample data, kept beside the tools rather than
// in the national register. Money is whole dollars.

// The debt shelf. Balances are what is owed today, APR is the yearly rate on
// the statement, and the minimum is the amount the lender asks for each month.
// The sample is a household carrying a card and two instalment loans.
export const DEFAULT_DEBTS = {
  extra: 300,
  items: [
    { id: 'card', name: 'Visa card', balance: 5800, apr: 26.9, min: 145 },
    { id: 'car', name: 'Car loan', balance: 9800, apr: 7.4, min: 240 },
    { id: 'student', name: 'Student loan', balance: 4200, apr: 5.2, min: 85 },
  ],
};

// The sinking-fund shelf: bills that arrive once a year but are paid for every
// month. savedMonths holds the zero-based months already set aside this year.
export const DEFAULT_SINKING = {
  items: [
    { id: 'home-insurance', name: 'Home insurance', amount: 1680, savedMonths: [0, 1, 2, 3, 4] },
    { id: 'car-insurance', name: 'Car insurance', amount: 1140, savedMonths: [0, 1, 2, 3, 4, 5, 6] },
    { id: 'travel', name: 'Travel', amount: 3600, savedMonths: [0, 1, 2, 3] },
    { id: 'boiler', name: 'Boiler and repairs', amount: 2400, savedMonths: [0, 1, 2] },
    { id: 'holidays', name: 'Holidays and gifts', amount: 1500, savedMonths: [0, 1, 2, 3, 4, 5] },
  ],
};

export const DEBT_COLORS = ['var(--cobalt)', 'var(--pistachio)', 'var(--tangerine)', 'var(--sky)'];
