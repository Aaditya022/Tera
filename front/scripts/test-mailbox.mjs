/** Mutating smoke tests must use a tester-controlled inbox or a capture server. */
export function requireTestEmail(name) {
  const value = process.env[name]?.trim();
  if (!value || !/^[^\s@<>]+@[^\s@<>]+$/.test(value)) throw new Error(`Set ${name} to a controlled test mailbox`);
  return value;
}
