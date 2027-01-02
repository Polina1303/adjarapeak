export const STORE_HOURS = {
  opens: "11:00",
  closes: "20:00",
  saturdayCloses: "21:00",
};

const saturday = `${STORE_HOURS.opens}–${STORE_HOURS.saturdayCloses}`;
const otherDays = `${STORE_HOURS.opens}–${STORE_HOURS.closes}`;

export const STORE_HOURS_TEXT = {
  RU: `Суббота ${saturday}, остальные дни ${otherDays}`,
  EN: `Saturday ${saturday}, all other days ${otherDays}`,
  GE: `შაბათს ${saturday}, სხვა დღეებში ${otherDays}`,
};
