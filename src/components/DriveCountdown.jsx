import React from 'react';
import { daysBetween } from '../lib/dates.js';

export default function DriveCountdown({ driveDate, today }) {
  if (!driveDate) return null;
  const n = daysBetween(today, driveDate);
  if (n < 0) return null;
  if (n === 0) return <p className="drive">Drive day is today</p>;
  return <p className="drive">{n} {n === 1 ? 'day' : 'days'} to drive</p>;
}
