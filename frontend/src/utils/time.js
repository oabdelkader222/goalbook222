export const to12h = (time, t) => {
  const [h, m] = time.split(':').map(Number);
  const isAm = h < 12;
  const period = t ? (isAm ? t('am') : t('pm')) : (isAm ? 'AM' : 'PM');
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
};

export const addTime = (time, hours) => {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + hours * 60;
  const rh = Math.floor(total / 60) % 24;
  const rm = total % 60;
  return `${String(rh).padStart(2, '0')}:${String(rm).padStart(2, '0')}`;
};
