/** "***7658": enough to recognise a number in a log without writing all of it down. */
export const maskPhone = (phone: string): string => `***${phone.replace(/\D/g, "").slice(-4)}`;
